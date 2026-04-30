import { TFunction } from 'react-i18next';

import {
  SelectTypeaheadOptionGroup,
  SelectTypeaheadOptionProps,
} from '@kubevirt-utils/components/SelectTypeahead/SelectTypeahead';

const toOption = (value: string): SelectTypeaheadOptionProps => ({ value });

/**
 * Suggested keys (alphabetically), then other user keys on the resource/session, then platform keys under System.
 */
export const buildMetadataKeyOptionGroups = (
  t: TFunction,
  predefinedKeys: readonly string[],
  resourceKeys: string[],
  sessionKeys: string[],
  isSystemKey: (key: string) => boolean,
): SelectTypeaheadOptionGroup[] => {
  const predefinedSet = new Set(predefinedKeys.map((k) => k.trim()).filter(Boolean));
  const allKeys = new Set([...resourceKeys, ...sessionKeys].map((k) => k.trim()).filter(Boolean));

  const userOptions: SelectTypeaheadOptionProps[] = [];
  const seenUser = new Set<string>();

  for (const key of predefinedKeys) {
    const k = key.trim();
    if (!k || isSystemKey(k) || seenUser.has(k)) {
      continue;
    }
    seenUser.add(k);
    userOptions.push(toOption(k));
  }

  const otherUserKeys = [...allKeys].filter((k) => !isSystemKey(k) && !predefinedSet.has(k)).sort();
  for (const k of otherUserKeys) {
    if (!seenUser.has(k)) {
      seenUser.add(k);
      userOptions.push(toOption(k));
    }
  }

  userOptions.sort((a, b) => a.value.localeCompare(b.value));

  const systemKeys = [...allKeys].filter((k) => isSystemKey(k)).sort();

  const groups: SelectTypeaheadOptionGroup[] = [];

  if (userOptions.length > 0) {
    groups.push({ groupLabel: t('Suggested keys'), options: userOptions });
  }
  if (systemKeys.length > 0) {
    groups.push({ groupLabel: t('System'), options: systemKeys.map(toOption) });
  }

  return groups;
};
