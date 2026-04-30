/** Well-known platform / controller prefixes (not user-defined tags). */
const SYSTEM_METADATA_KEY_PREFIXES = [
  'kubevirt.io/',
  'vm.kubevirt.io/',
  'vm.openshift.io/',
  'app.kubernetes.io/',
  'kubernetes.io/',
  'openshift.io/',
  'kubectl.kubernetes.io/',
  'k8s.io/',
  'helm.sh/',
  'kubemacpool.io/',
] as const;

/**
 * True for platform-, distribution-, or controller-managed label/annotation keys.
 * Also matches subdomains such as pod-security.kubernetes.io/*.
 */
export const isSystemLabelKey = (key: string): boolean => {
  const k = key.trim();
  if (!k) {
    return false;
  }
  for (const prefix of SYSTEM_METADATA_KEY_PREFIXES) {
    if (k.startsWith(prefix)) {
      return true;
    }
  }
  return k.includes('.kubernetes.io/');
};

export const partitionVmLabels = (
  labels: Record<string, string> | undefined,
): {
  other: [string, string][];
  system: [string, string][];
} => {
  const entries = Object.entries(labels ?? {}).sort(([a], [b]) => a.localeCompare(b));
  const system: [string, string][] = [];
  const other: [string, string][] = [];
  entries.forEach(([k, v]) => {
    if (isSystemLabelKey(k)) {
      system.push([k, v]);
    } else {
      other.push([k, v]);
    }
  });
  return { other, system };
};

export const isSystemAnnotationKey = (key: string): boolean => isSystemLabelKey(key);

export const getAnnotationSourceKind = (key: string): 'system' | 'user' =>
  isSystemAnnotationKey(key) ? 'system' : 'user';
