const KEY_VALUE_RE = /^[A-Za-z0-9]([-A-Za-z0-9_.]*[A-Za-z0-9])?$/;

/** Kubernetes DNS-1123 subdomain (label key prefix before `/`). Lowercase alphanumerics, `-`, `.`. */
const DNS1123_SUBDOMAIN_RE = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$/;

/** Kubernetes label / annotation key (optional DNS subdomain prefix + / + name). */
export const isValidK8sMetadataKey = (key: string): boolean => {
  if (!key || key.length > 253) {
    return false;
  }
  const slash = key.indexOf('/');
  if (slash === -1) {
    return key.length <= 63 && KEY_VALUE_RE.test(key);
  }
  const prefix = key.slice(0, slash);
  const remainder = key.slice(slash + 1);
  if (!prefix || !remainder || prefix.length > 253) {
    return false;
  }
  if (!DNS1123_SUBDOMAIN_RE.test(prefix)) {
    return false;
  }
  return remainder
    .split('/')
    .every((part) => part.length <= 63 && part.length > 0 && KEY_VALUE_RE.test(part));
};
