import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

export type CapabilityId =
  | 'high-availability'
  | 'host-network'
  | 'load-balancing'
  | 'network-observability'
  | 'observability';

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
