import { getValidNamespace } from '@kubevirt-utils/utils/utils';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { VirtFeatureOperatorItemsMap } from '../../utils/VirtualizationFeaturesContext/utils/types';

const operatorCatalogKeywords: Record<VirtualizationFeatureOperators, string> = {
  'cluster-kube-descheduler-operator': 'descheduler',
  'cluster-logging': 'logging',
  'cluster-observability-operator': 'observability',
  'fence-agents-remediation': 'fence-agents',
  'kubernetes-nmstate-operator': 'nmstate',
  'kubevirt-hyperconverged': 'kubevirt',
  'local-storage-operator': 'local-storage',
  'loki-operator': 'loki',
  'metallb-operator': 'metallb',
  'mtv-operator': 'migration-toolkit',
  'multicluster-engine': 'multicluster-engine',
  'netobserv-operator': 'netobserv',
  'node-feature-discovery': 'node-feature-discovery',
  'node-healthcheck-operator': 'node-health',
  'node-maintenance-operator': 'node-maintenance',
  'numaresources-operator': 'numa',
  'oadp-operator': 'oadp',
  'openshift-sandboxed-containers-operator': 'sandboxed-containers',
};

const getOperatorHubURL = (uid: string, namespace: string) =>
  `/catalog/ns/${namespace || 'default'}?selectedId=${uid}`;

export const getOperatorCatalogUrl = (
  operatorName: VirtualizationFeatureOperators,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  namespace: string,
): string => {
  const selectedOperatorUrl = operatorDetailsMap?.[operatorName]?.operatorHubURL;
  if (selectedOperatorUrl) {
    return selectedOperatorUrl;
  }

  const packageUid = operatorItemsMap?.[operatorName]?.[0]?.uid;
  if (packageUid) {
    return getOperatorHubURL(packageUid, namespace);
  }

  const keyword = operatorCatalogKeywords[operatorName] ?? operatorName;
  return `/catalog/ns/${getValidNamespace(namespace)}?keyword=${encodeURIComponent(keyword)}`;
};
