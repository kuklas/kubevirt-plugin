export type AutopilotAssetStatus = 'ERROR' | 'EXCLUDED' | 'FILTERED' | 'INCLUDED';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

export type AutopilotAssetDefinition = {
  asset: string;
  component: string;
  operatorName: VirtualizationFeatureOperators;
  path: string;
};

export type ResolvedAutopilotAsset = AutopilotAssetDefinition & {
  details?: string;
  reason?: string;
  status: AutopilotAssetStatus;
};

export type AutopilotAssetRollup = {
  error: number;
  excluded: number;
  filtered: number;
  included: number;
  total: number;
};
