export const KUBEVIRT_HYPERCONVERGED_OPERATOR_NAME = 'kubevirt-hyperconverged';
export const MTV_OPERATOR_NAME = 'mtv-operator';
export const NMSTATE_OPERATOR_NAME = 'kubernetes-nmstate-operator';
export const NETOBSERV_OPERATOR_NAME = 'netobserv-operator';
export const NODE_HEALTH_OPERATOR_NAME = 'node-healthcheck-operator';
export const FENCE_AGENTS_OPERATOR_NAME = 'fence-agents-remediation';
export const NODE_MAINTENANCE_OPERATOR_NAME = 'node-maintenance-operator';
export const DESCHEDULER_OPERATOR_NAME = 'cluster-kube-descheduler-operator';
export const CLUSTER_OBSERVABILITY_OPERATOR_NAME = 'cluster-observability-operator';
export const LOKI_OPERATOR_NAME = 'loki-operator';
export const CLUSTER_LOGGING_OPERATOR_NAME = 'cluster-logging';
export const LOCAL_STORAGE_OPERATOR_NAME = 'local-storage-operator';
export const METALLB_OPERATOR_NAME = 'metallb-operator';
export const NUMARESOURCES_OPERATOR_NAME = 'numaresources-operator';
export const OADP_OPERATOR_NAME = 'oadp-operator';
export const SANDBOXED_CONTAINERS_OPERATOR_NAME = 'openshift-sandboxed-containers-operator';
export const MULTICLUSTER_ENGINE_OPERATOR_NAME = 'multicluster-engine';
export const NODE_FEATURE_DISCOVERY_OPERATOR_NAME = 'node-feature-discovery';

export const OPERATOR_HUB_PATH = '/operatorhub';

/** OLM package names watched for Virtualization features and platform capabilities. */
export const operatorPackageNames = [
  KUBEVIRT_HYPERCONVERGED_OPERATOR_NAME,
  MTV_OPERATOR_NAME,
  NMSTATE_OPERATOR_NAME,
  NETOBSERV_OPERATOR_NAME,
  NODE_HEALTH_OPERATOR_NAME,
  FENCE_AGENTS_OPERATOR_NAME,
  NODE_MAINTENANCE_OPERATOR_NAME,
  DESCHEDULER_OPERATOR_NAME,
  CLUSTER_OBSERVABILITY_OPERATOR_NAME,
  LOKI_OPERATOR_NAME,
  CLUSTER_LOGGING_OPERATOR_NAME,
  LOCAL_STORAGE_OPERATOR_NAME,
  METALLB_OPERATOR_NAME,
  NUMARESOURCES_OPERATOR_NAME,
  OADP_OPERATOR_NAME,
  SANDBOXED_CONTAINERS_OPERATOR_NAME,
  MULTICLUSTER_ENGINE_OPERATOR_NAME,
  NODE_FEATURE_DISCOVERY_OPERATOR_NAME,
];
