import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityId } from './capabilityIds';

export type { CapabilityId };

export type CapabilityInstallStatus = 'degraded' | 'healthy' | 'installing' | 'missing';

export type PlatformCapabilityDefinition = {
  advancedSettingsLabel?: string;
  description: string;
  helpBody: string;
  id: CapabilityId;
  operators: VirtualizationFeatureOperators[];
  title: string;
};

export type CapabilityInventoryItem = PlatformCapabilityDefinition & {
  autopilotEnabled: boolean;
  installStatus: CapabilityInstallStatus;
};

export type OperatorUninstallTarget = {
  capability: CapabilityInventoryItem;
  operatorLabel: string;
  operatorName: VirtualizationFeatureOperators;
};
