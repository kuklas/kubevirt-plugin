/**
 * When running `npm run dev`, empty metadata tables are hard to review.
 * These samples are for display only and are not written to the cluster.
 */
import { getAnnotationSourceKind } from './labelMetadataUtils';

const isDevBuild = typeof process !== 'undefined' && process.env.NODE_ENV === 'development';

/** Shown only when the VM has no labels (development only). */
export const DEV_SAMPLE_LABELS: Record<string, string> = {
  'app.kubernetes.io/managed-by': 'kubevirt',
  'application/component': 'frontend',
  'application/part-of': 'store',
  Environment: 'production',
  'kubevirt.io/domain': 'fedora-yellow-primped-78',
  'kubevirt.io/nodeName': 'worker-node-03',
  'kubevirt.io/schedulable': 'true',
  'kubevirt.io/size': 'small',
  /** Multi-value style (bare key + suffixed siblings) — display-only, dev UI review */
  Owner: 'Stefan',
  'owner/yifat': 'Yifat',
  Region: 'us-east-1',
  'vm.kubevirt.io/name': 'demo-vm',
};

/** Dev-only sample rows merged when the VM has no user annotations (empty or system-only). */
export const DEV_SAMPLE_ANNOTATIONS: Record<string, string> = {
  description: 'Sample annotation for local UI review',
  'kubevirt.io/created-by': 'sample-data',
  'openshift.io/description': 'Demo workload',
};

/** True when the labels table shows {@link DEV_SAMPLE_LABELS} instead of cluster data. */
export const isShowingDevLabelSamples = (actual: Record<string, string> | undefined): boolean => {
  const a = actual ?? {};
  return isDevBuild && Object.keys(a).length === 0;
};

export const getLabelsForMetadataTable = (
  actual: Record<string, string> | undefined,
): Record<string, string> => {
  const a = actual ?? {};
  if (!isDevBuild || Object.keys(a).length > 0) {
    return a;
  }
  return { ...DEV_SAMPLE_LABELS };
};

export const hasUserCreatedAnnotations = (actual: Record<string, string> | undefined): boolean =>
  Object.keys(actual ?? {}).some((k) => getAnnotationSourceKind(k) === 'user');

/** Dev-only: VM has no user annotations (empty or system-only); table may merge sample rows. */
export const isShowingDevAnnotationSamples = (
  actual: Record<string, string> | undefined,
): boolean => {
  const a = actual ?? {};
  return isDevBuild && !hasUserCreatedAnnotations(a);
};

export const getAnnotationsForMetadataTable = (
  actual: Record<string, string> | undefined,
): Record<string, string> => {
  const a = actual ?? {};
  if (!isDevBuild || hasUserCreatedAnnotations(a)) {
    return a;
  }
  return { ...DEV_SAMPLE_ANNOTATIONS, ...a };
};
