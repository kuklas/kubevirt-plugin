import { getValidNamespace } from '@kubevirt-utils/utils/utils';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { VirtFeatureOperatorItemsMap } from '../../utils/VirtualizationFeaturesContext/utils/types';

const operatorCatalogKeywords: Record<VirtualizationFeatureOperators, string> = {
  'cluster-kube-descheduler-operator': 'descheduler',
  'cluster-observability-operator': 'observability',
  'fence-agents-remediation': 'fence-agents',
  'kubernetes-nmstate-operator': 'nmstate',
  'netobserv-operator': 'netobserv',
  'node-healthcheck-operator': 'node-health',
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
