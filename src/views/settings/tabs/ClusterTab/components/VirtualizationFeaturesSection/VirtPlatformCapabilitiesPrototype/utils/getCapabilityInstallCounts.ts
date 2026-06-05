import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { getCapabilityInstallStatus } from './getCapabilityInstallStatus';
import { CapabilityId, CapabilityInstallStatus, PlatformCapabilityDefinition } from './types';

export type CapabilityInstallCounts = {
  degraded: number;
  healthy: number;
  installing: number;
  missing: number;
  total: number;
};

type GetCapabilityInstallCountsOptions = {
  isLiveScenario: boolean;
  operatorDetailsMap?: OperatorDetailsMap;
  statusByCapability?: Partial<Record<CapabilityId, CapabilityInstallStatus>>;
};

/** Shared install counts for General Information and the features inventory. */
export const getCapabilityInstallCounts = (
  definitions: PlatformCapabilityDefinition[],
  { isLiveScenario, operatorDetailsMap, statusByCapability }: GetCapabilityInstallCountsOptions,
): CapabilityInstallCounts => {
  const statuses = definitions.map((definition) =>
    isLiveScenario
      ? getCapabilityInstallStatus(definition, operatorDetailsMap)
      : statusByCapability?.[definition.id] ?? 'missing',
  );

  return {
    degraded: statuses.filter((status) => status === 'degraded').length,
    healthy: statuses.filter((status) => status === 'healthy').length,
    installing: statuses.filter((status) => status === 'installing').length,
    missing: statuses.filter((status) => status === 'missing').length,
    total: definitions.length,
  };
};
