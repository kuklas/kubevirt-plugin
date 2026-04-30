import { TFunction } from 'react-i18next';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';

import { isValidK8sMetadataKey } from './metadataKeyValidation';

type AnnotationRow = { key: string; value: string };

export type AnnotationOverwritePreview = {
  key: string;
  newValue: string;
  previousValue: string;
};

export type AnnotationSubmitResult =
  | { annotations: Record<string, string>; ok: true; overwrites: AnnotationOverwritePreview[] }
  | { error: string; ok: false };

export const buildAnnotationsFromModalRows = (
  t: TFunction,
  vm: V1VirtualMachine,
  rows: AnnotationRow[],
): AnnotationSubmitResult => {
  const prior: Record<string, string> = { ...(vm?.metadata?.annotations ?? {}) };
  const next: Record<string, string> = { ...prior };
  const seen = new Set<string>();
  const overwrites: AnnotationOverwritePreview[] = [];

  for (const row of rows) {
    const k = row.key.trim();
    const v = row.value;
    if (!k && !v?.trim()) {
      continue;
    }
    if (!k) {
      return { error: t('Each row needs a key.'), ok: false };
    }
    if (!isValidK8sMetadataKey(k)) {
      return { error: t('Annotation key "{{key}}" is not valid.', { key: k }), ok: false };
    }
    if (seen.has(k)) {
      return { error: t('Duplicate key "{{key}}" in the form.', { key: k }), ok: false };
    }
    seen.add(k);
    const newValue = v ?? '';
    if (Object.prototype.hasOwnProperty.call(prior, k) && prior[k] !== newValue) {
      overwrites.push({
        key: k,
        newValue,
        previousValue: prior[k],
      });
    }
    next[k] = newValue;
  }

  if (seen.size === 0) {
    return { error: t('Add at least one annotation.'), ok: false };
  }

  return { annotations: next, ok: true, overwrites };
};
