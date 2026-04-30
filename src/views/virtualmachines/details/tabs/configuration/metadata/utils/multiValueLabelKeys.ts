import { isValidK8sMetadataKey } from './metadataKeyValidation';

const SEGMENT_RE = /^[A-Za-z0-9]([-A-Za-z0-9_.]*[A-Za-z0-9])?$/;

const DNS1123_SUBDOMAIN_RE = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$/;

/**
 * First segment of a logical key, normalized to a Kubernetes DNS-1123 subdomain (prefix before `/`
 * in a qualified label key must be lowercase RFC 1123).
 */
export const rfc1123DnsSubdomainPrefixForMultiValueLabels = (logicalKey: string): string => {
  const first = logicalKey.split('/')[0];
  const s = first
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .replace(/-+/g, '-');
  if (!s || !DNS1123_SUBDOMAIN_RE.test(s)) {
    return 'mv';
  }
  return s.slice(0, 253);
};

/**
 * Slug from a label value for use as the segment after the DNS prefix (must match K8s key segment rules).
 */
export const slugFromLabelValue = (value: string, fallbackIndex: number): string => {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug || slug.length > 63 || !SEGMENT_RE.test(slug)) {
    return `m${fallbackIndex}`;
  }
  return slug.slice(0, 63);
};

/**
 * When the Add labels form has multiple rows with the same logical key, Kubernetes still needs
 * distinct map keys. The first row keeps `logicalKey`; later rows use
 * `{dns1123Prefix(logicalKey)}/{slug}` so the prefix is a valid lowercase DNS subdomain.
 */
export const allocatePhysicalLabelKey = (
  next: Record<string, string>,
  logicalKey: string,
  value: string,
  zeroBasedIndexAmongSameLogical: number,
  totalRowsForThisLogical: number,
): string => {
  if (totalRowsForThisLogical <= 1) {
    return logicalKey;
  }
  if (zeroBasedIndexAmongSameLogical === 0) {
    return logicalKey;
  }
  const prefix = rfc1123DnsSubdomainPrefixForMultiValueLabels(logicalKey);
  const baseSlug = slugFromLabelValue(value, zeroBasedIndexAmongSameLogical);
  let candidate = `${prefix}/${baseSlug}`;
  let bump = 0;
  while (
    Object.prototype.hasOwnProperty.call(next, candidate) ||
    !isValidK8sMetadataKey(candidate)
  ) {
    bump += 1;
    candidate = `${prefix}/${baseSlug}-${bump}`;
    if (candidate.length > 253) {
      candidate = `${prefix}/m${zeroBasedIndexAmongSameLogical + bump}`;
    }
  }
  return candidate;
};

/**
 * In an expanded label-group, show the bare key’s original casing when this row is a suffixed
 * sibling of that bare key (multi-value encoding). Otherwise show the full key (e.g. application/part-of).
 */
export const getDisplayKeyInLabelGroup = (
  groupId: string,
  fullKey: string,
  entries: [string, string][],
): string => {
  const bareEntry = entries.find(([k]) => !k.includes('/'));
  const bareKey = bareEntry?.[0];
  const groupNorm = groupId.toLowerCase();
  const hasBareKey =
    bareKey !== undefined && (bareKey === groupId || bareKey.toLowerCase() === groupNorm);
  const fullPrefix = fullKey.includes('/')
    ? fullKey.slice(0, fullKey.indexOf('/')).toLowerCase()
    : '';
  if (hasBareKey && bareKey && fullKey.includes('/') && fullPrefix === bareKey.toLowerCase()) {
    return bareKey;
  }
  return fullKey;
};
