import { TFunction } from 'react-i18next';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';

import {
  countLabelGroupSlotsOnMap,
  findExistingLabelKeyCaseVariantOnVm,
} from './labelCaseVariantOnVm';
import { isValidK8sMetadataKey } from './metadataKeyValidation';
import { allocatePhysicalLabelKey } from './multiValueLabelKeys';

const KEY_VALUE_RE = /^[A-Za-z0-9]([-A-Za-z0-9_.]*[A-Za-z0-9])?$/;

const isValidK8sLabelValue = (value: string): boolean =>
  value === '' || (value.length <= 63 && KEY_VALUE_RE.test(value));

export type LabelModalRowInput = {
  /** When the typed key matches an existing key except for letter case, choose how to apply it. */
  caseVariantResolution?: 'merge-with-existing' | 'separate-key';
  key: string;
  value: string;
};

export type LabelOverwritePreview = {
  newValue: string;
  physicalKey: string;
  previousValue: string;
};

export type LabelSubmitResult =
  | { error: string; ok: false }
  | { labels: Record<string, string>; ok: true; overwrites: LabelOverwritePreview[] };

type ContributingRow = { logicalKey: string; typedKey: string; value: string };

export const buildLabelsFromModalRows = (
  t: TFunction,
  vm: V1VirtualMachine,
  rows: LabelModalRowInput[],
): LabelSubmitResult => {
  const prior: Record<string, string> = { ...(vm?.metadata?.labels ?? {}) };
  const next: Record<string, string> = { ...prior };

  const contributing: ContributingRow[] = [];
  for (const row of rows) {
    const k = row.key.trim();
    const v = row.value.trim();
    if (!k && !v) {
      continue;
    }
    if (!k) {
      return { error: t('Each row needs a key.'), ok: false };
    }
    if (!isValidK8sMetadataKey(k)) {
      return { error: t('Label key "{{key}}" is not valid.', { key: k }), ok: false };
    }
    if (!isValidK8sLabelValue(v)) {
      return { error: t('Label value for key "{{key}}" is not valid.', { key: k }), ok: false };
    }

    const canonical = findExistingLabelKeyCaseVariantOnVm(prior, k);
    const useSeparate = canonical !== undefined && row.caseVariantResolution === 'separate-key';
    const logicalKey = useSeparate || !canonical ? k : canonical;

    contributing.push({ logicalKey, typedKey: k, value: v });
  }

  if (contributing.length === 0) {
    return { error: t('Add at least one label.'), ok: false };
  }

  const logicalCounts = new Map<string, number>();
  contributing.forEach(({ logicalKey }) => {
    logicalCounts.set(logicalKey, (logicalCounts.get(logicalKey) ?? 0) + 1);
  });

  for (const [logicalKey, count] of logicalCounts.entries()) {
    if (count > 1 && logicalKey.includes('/')) {
      return {
        error: t(
          'Multiple rows with the same key that contains a slash (/) are not supported. Use a different key for each row.',
        ),
        ok: false,
      };
    }
  }

  const overwrites: LabelOverwritePreview[] = [];

  const logicalOrder = [...new Set(contributing.map((c) => c.logicalKey))];
  const byLogical = new Map<string, ContributingRow[]>();
  contributing.forEach((c) => {
    const list = byLogical.get(c.logicalKey) ?? [];
    list.push(c);
    byLogical.set(c.logicalKey, list);
  });

  for (const logicalKey of logicalOrder) {
    const bucket = byLogical.get(logicalKey) ?? [];
    const overwriteBare = bucket.find(
      (r) => r.typedKey === logicalKey && Object.prototype.hasOwnProperty.call(prior, logicalKey),
    );
    const rest = bucket.filter((r) => r !== overwriteBare);

    const pushPhysical = (value: string, idx: number, total: number): null | string => {
      const physical = allocatePhysicalLabelKey(next, logicalKey, value, idx, total);
      if (!isValidK8sMetadataKey(physical)) {
        return t('Label key "{{key}}" is not valid.', { key: physical });
      }
      const newValue = value.trim();
      if (Object.prototype.hasOwnProperty.call(prior, physical) && prior[physical] !== newValue) {
        overwrites.push({
          newValue,
          physicalKey: physical,
          previousValue: prior[physical],
        });
      }
      next[physical] = newValue;
      return null;
    };

    if (overwriteBare) {
      const err = pushPhysical(overwriteBare.value, 0, 1);
      if (err) {
        return { error: err, ok: false };
      }
    }

    if (rest.length > 0) {
      const idxStart = countLabelGroupSlotsOnMap(next, logicalKey);
      const total = idxStart + rest.length;
      let idx = idxStart;
      for (const r of rest) {
        const err = pushPhysical(r.value, idx, total);
        if (err) {
          return { error: err, ok: false };
        }
        idx += 1;
      }
    }
  }

  return { labels: next, ok: true, overwrites };
};
