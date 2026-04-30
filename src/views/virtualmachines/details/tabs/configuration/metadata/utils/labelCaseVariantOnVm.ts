/**
 * If `typedKey` differs only by letter case from an existing label key on the VM, returns that
 * existing key (exact casing as stored). Otherwise `undefined`.
 */
export const findExistingLabelKeyCaseVariantOnVm = (
  labels: Record<string, string> | undefined,
  typedKey: string,
): string | undefined => {
  const t = typedKey.trim();
  if (!t) {
    return undefined;
  }
  const lower = t.toLowerCase();
  const keys = Object.keys(labels ?? {});
  const variants = keys.filter((k) => k !== t && k.toLowerCase() === lower);
  if (variants.length === 0) {
    return undefined;
  }
  const bare = variants.filter((k) => !k.includes('/'));
  if (bare.length === 1) {
    return bare[0];
  }
  return [...variants].sort((a, b) => a.localeCompare(b))[0];
};

/** Keys that belong to the same multi-value / prefix group as `logicalKey` (exact casing). */
export const countLabelGroupSlotsOnMap = (
  map: Record<string, string>,
  logicalKey: string,
): number => {
  const prefixLower = logicalKey.toLowerCase();
  return Object.keys(map).filter(
    (k) =>
      k === logicalKey ||
      (k.includes('/') && k.slice(0, k.indexOf('/')).toLowerCase() === prefixLower),
  ).length;
};
