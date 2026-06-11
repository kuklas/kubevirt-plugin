import { TFunction } from 'i18next';

import {
  OperatorsToInstall,
  VirtualizationFeatureOperators,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { getPlatformCapabilityDefinitions } from './capabilities';
import { getCapabilityIdsForOperators } from './getCapabilityIdsForOperators';
import { CapabilityId, CapabilityInstallStatus } from './types';

export const DEMO_BUNDLE_INSTALL_DURATION_MS = 3000;

export const getOperatorNamesFromInstallRequest = (
  toInstall: OperatorsToInstall,
): VirtualizationFeatureOperators[] =>
  Object.entries(toInstall)
    .filter(([, selected]) => selected)
    .map(([operatorName]) => operatorName as VirtualizationFeatureOperators);

export const getDemoInstallStatusUpdates = (
  toInstall: OperatorsToInstall,
  status: CapabilityInstallStatus,
  t: TFunction,
): Partial<Record<CapabilityId, CapabilityInstallStatus>> => {
  const definitions = getPlatformCapabilityDefinitions(t);
  const capabilityIds = getCapabilityIdsForOperators(
    definitions,
    getOperatorNamesFromInstallRequest(toInstall),
  );

  return capabilityIds.reduce<Partial<Record<CapabilityId, CapabilityInstallStatus>>>(
    (updates, capabilityId) => {
      updates[capabilityId] = status;
      return updates;
    },
    {},
  );
};
