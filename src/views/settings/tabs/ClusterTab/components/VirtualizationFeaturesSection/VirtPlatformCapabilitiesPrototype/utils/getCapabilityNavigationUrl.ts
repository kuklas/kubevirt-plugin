import { ClusterServiceVersionModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { getResourceUrl } from '@kubevirt-utils/resources/shared';
import { getValidNamespace } from '@kubevirt-utils/utils/utils';
import { OPERATOR_HUB_PATH } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import {
  InstallState,
  VirtualizationFeatureOperators,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import {
  OperatorDetailsMap,
  OperatorResources,
  VirtFeatureOperatorItemsMap,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';
import { clusterServiceVersionFor } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/utils';

import { getOperatorCatalogUrl } from './getOperatorCatalogUrl';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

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

const getCatalogOperatorForCapability = (
  capability: CapabilityInventoryItem,
  operatorDetailsMap: OperatorDetailsMap | undefined,
): VirtualizationFeatureOperators => {
  const notInstalled = capability.operators.find(
    (operator) => operatorDetailsMap?.[operator]?.installState === InstallState.NOT_INSTALLED,
  );

  return notInstalled ?? capability.operators[0];
};

/** Console URL for capability title: Installed Operators (CSV) or Software Catalog. */
export const getCapabilityNavigationUrl = (
  capability: CapabilityInventoryItem,
  installStatus: CapabilityInstallStatus,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  operatorResources: OperatorResources | undefined,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  namespace: string,
): string => {
  const validNamespace = getValidNamespace(namespace);

  if (installStatus === 'missing') {
    const operatorName = getCatalogOperatorForCapability(capability, operatorDetailsMap);
    return getOperatorCatalogUrl(
      operatorName,
      operatorDetailsMap,
      operatorItemsMap,
      validNamespace,
    );
  }

  for (const operatorName of capability.operators) {
    const csvUrl = getInstalledOperatorCsvUrl(operatorName, operatorItemsMap, operatorResources);
    if (csvUrl) {
      return csvUrl;
    }
  }

  return `${OPERATOR_HUB_PATH}/ns/${validNamespace}`;
};
