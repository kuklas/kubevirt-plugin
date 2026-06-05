import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

export const getOperatorCatalogLabel = (
  operatorName: VirtualizationFeatureOperators,
  t: TFunction,
): string => {
  const labels: Record<VirtualizationFeatureOperators, string> = {
    'cluster-kube-descheduler-operator': t('Descheduler'),
    'cluster-logging': t('OpenShift Logging'),
    'cluster-observability-operator': t('Cluster observability'),
    'fence-agents-remediation': t('Fence agents remediation'),
    'kubernetes-nmstate-operator': t('Host network management (NMState)'),
    'kubevirt-hyperconverged': t('OpenShift Virtualization'),
    'local-storage-operator': t('Local storage'),
    'loki-operator': t('Loki'),
    'metallb-operator': t('MetalLB'),
    'mtv-operator': t('Migration Toolkit for Virtualization'),
    'multicluster-engine': t('Multicluster engine'),
    'netobserv-operator': t('Network observability'),
    'node-feature-discovery': t('Node feature discovery'),
    'node-healthcheck-operator': t('Node health check'),
    'node-maintenance-operator': t('Node maintenance'),
    'numaresources-operator': t('NUMA resources'),
    'oadp-operator': t('OADP'),
    'openshift-sandboxed-containers-operator': t('Sandboxed containers'),
  };

  return labels[operatorName];
};
