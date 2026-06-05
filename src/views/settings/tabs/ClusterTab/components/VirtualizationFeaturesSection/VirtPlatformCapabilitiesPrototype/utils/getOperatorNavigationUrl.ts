import { ClusterServiceVersionModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { getResourceUrl } from '@kubevirt-utils/resources/shared';
import { getValidNamespace } from '@kubevirt-utils/utils/utils';
import { OPERATOR_HUB_PATH } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import {
  OperatorDetailsMap,
  OperatorResources,
  VirtFeatureOperatorItemsMap,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';
import { clusterServiceVersionFor } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/utils';

import { getOperatorCatalogUrl } from './getOperatorCatalogUrl';
import { CapabilityInstallStatus } from './types';

const getInstalledOperatorCsvUrl = (
  operatorName: VirtualizationFeatureOperators,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  operatorResources: OperatorResources | undefined,
): string | undefined => {
  const subscription = operatorItemsMap?.[operatorName]?.[0]?.subscription;
  const csvName = subscription?.status?.installedCSV;
  const clusterServiceVersion =
    csvName &&
    operatorResources?.clusterServiceVersions &&
    clusterServiceVersionFor(operatorResources.clusterServiceVersions, csvName);

  if (!clusterServiceVersion) {
    return undefined;
  }

  return getResourceUrl({
    model: ClusterServiceVersionModel,
    resource: clusterServiceVersion,
  });
};

/** Console URL for one operator: CSV details or Software Catalog. */
export const getOperatorNavigationUrl = (
  operatorName: VirtualizationFeatureOperators,
  installStatus: CapabilityInstallStatus,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  operatorResources: OperatorResources | undefined,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  namespace: string,
): string => {
  const validNamespace = getValidNamespace(namespace);

  if (installStatus === 'missing') {
    return getOperatorCatalogUrl(
      operatorName,
      operatorDetailsMap,
      operatorItemsMap,
      validNamespace,
    );
  }

  return (
    getInstalledOperatorCsvUrl(operatorName, operatorItemsMap, operatorResources) ??
    `${OPERATOR_HUB_PATH}/ns/${validNamespace}`
  );
};
