import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

export const getOperatorCatalogLabel = (
  operatorName: VirtualizationFeatureOperators,
  t: TFunction,
): string => {
  const labels: Record<VirtualizationFeatureOperators, string> = {
    'cluster-kube-descheduler-operator': t('Descheduler'),
    'cluster-observability-operator': t('Cluster observability'),
    'fence-agents-remediation': t('Fence agents remediation'),
    'kubernetes-nmstate-operator': t('Host network management (NMState)'),
    'netobserv-operator': t('Network observability'),
    'node-healthcheck-operator': t('Node health check'),
  };

  return labels[operatorName];
};
