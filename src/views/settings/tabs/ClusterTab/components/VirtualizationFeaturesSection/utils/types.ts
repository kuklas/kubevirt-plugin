export type VirtualizationFeatureOperators =
  | 'cluster-kube-descheduler-operator'
  | 'cluster-logging'
  | 'cluster-observability-operator'
  | 'fence-agents-remediation'
  | 'kubernetes-nmstate-operator'
  | 'kubevirt-hyperconverged'
  | 'local-storage-operator'
  | 'loki-operator'
  | 'metallb-operator'
  | 'mtv-operator'
  | 'multicluster-engine'
  | 'netobserv-operator'
  | 'node-feature-discovery'
  | 'node-healthcheck-operator'
  | 'node-maintenance-operator'
  | 'numaresources-operator'
  | 'oadp-operator'
  | 'openshift-sandboxed-containers-operator';

export enum InstallState {
  'FAILED' = 'failed',
  'INSTALLED' = 'installed',
  'INSTALLING' = 'installing',
  'NOT_INSTALLED' = 'notInstalled',
  'UNKNOWN' = 'unknown',
}

export type OperatorsToInstall = Partial<Record<VirtualizationFeatureOperators, boolean>>;
