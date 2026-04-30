import { isSystemLabelKey } from '@virtualmachines/details/tabs/configuration/metadata/utils/labelMetadataUtils';

export const VM_LABEL_SEARCH_SYSTEM_TOKEN = '@vm-search/system';

export const vmLabelSearchGroupToken = (groupId: string): string => `@vm-search/group/${groupId}`;

export const isVmLabelSearchSystemToken = (token: string): boolean =>
  token === VM_LABEL_SEARCH_SYSTEM_TOKEN;

export const parseVmLabelSearchGroupToken = (token: string): string | undefined => {
  const prefix = '@vm-search/group/';
  return token.startsWith(prefix) ? token.slice(prefix.length) : undefined;
};

// Group id = full key if no slash, else lowercase substring before first slash (Kubernetes DNS prefix).
export const vmLabelSearchGroupIdForKey = (key: string): string => {
  const i = key.indexOf('/');
  return i === -1 ? key : key.slice(0, i).toLowerCase();
};

export const vmLabelSearchFormatGroupTitle = (groupId: string): string =>
  groupId.length > 0 ? `${groupId.charAt(0).toUpperCase()}${groupId.slice(1)}` : groupId;

export const isVmLabelSearchSystemLabelKey = (key: string): boolean => isSystemLabelKey(key);

const matchesKeyValue = (labels: Record<string, string>, token: string): boolean => {
  const eq = token.indexOf('=');
  if (eq <= 0) {
    return false;
  }
  const key = token.slice(0, eq);
  const value = token.slice(eq + 1);
  return labels[key] === value;
};

// Whether VM labels satisfy one search token (caller ANDs multiple tokens).
export const vmLabelSearchTokenMatches = (
  labels: Record<string, string> | undefined,
  token: string,
): boolean => {
  const l = labels ?? {};
  if (isVmLabelSearchSystemToken(token)) {
    return Object.keys(l).some((k) => isVmLabelSearchSystemLabelKey(k));
  }
  const groupId = parseVmLabelSearchGroupToken(token);
  if (groupId !== undefined) {
    const want = groupId.toLowerCase();
    return Object.keys(l).some((k) => vmLabelSearchGroupIdForKey(k).toLowerCase() === want);
  }
  return matchesKeyValue(l, token);
};

const parseKvLabelToken = (token: string): { key: string; value: string } | undefined => {
  const eq = token.indexOf('=');
  if (eq <= 0 || token.startsWith('@')) {
    return undefined;
  }
  return { key: token.slice(0, eq), value: token.slice(eq + 1) };
};

/**
 * True if labels satisfy all search tokens. Key=value tokens that share the same key are OR’d
 * (match any of those values); distinct keys and non–key-value tokens are AND’d.
 * @param labels
 * @param tokens
 */
export const vmLabelSearchAllTokensMatch = (
  labels: Record<string, string> | undefined,
  tokens: string[],
): boolean => {
  if (!tokens.length) {
    return true;
  }
  const l = labels ?? {};
  const kvByKey = new Map<string, string[]>();
  const otherTokens: string[] = [];

  tokens.forEach((t) => {
    const kv = parseKvLabelToken(t);
    if (!kv) {
      otherTokens.push(t);
      return;
    }
    const list = kvByKey.get(kv.key) ?? [];
    list.push(t);
    kvByKey.set(kv.key, list);
  });

  for (const t of otherTokens) {
    if (!vmLabelSearchTokenMatches(l, t)) {
      return false;
    }
  }

  for (const [, keyTokens] of kvByKey) {
    const any = keyTokens.some((t) => vmLabelSearchTokenMatches(l, t));
    if (!any) {
      return false;
    }
  }

  return true;
};
