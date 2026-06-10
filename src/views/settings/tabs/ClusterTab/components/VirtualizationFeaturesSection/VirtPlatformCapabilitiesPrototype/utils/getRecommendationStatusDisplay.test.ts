import { TFunction } from 'i18next';

import { NUMARESOURCES_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import {
  getCapabilityRecommendationStatus,
  getRecommendationStatusFromContext,
} from './getRecommendationStatusDisplay';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const baseCapability = (
  overrides: Partial<CapabilityInventoryItem> = {},
): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id: 'numa',
  installStatus: 'healthy',
  operators: [],
  title: 'NUMA-aware scheduling',
  ...overrides,
});

const baseAsset = (overrides: Partial<ResolvedAutopilotAsset> = {}): ResolvedAutopilotAsset => ({
  asset: 'numaresources-operator',
  component: 'NUMAResources',
  operatorName: NUMARESOURCES_OPERATOR_NAME,
  path: 'active/numa/operator.yaml.tpl',
  status: 'INCLUDED',
  ...overrides,
});

describe('getRecommendationStatusFromContext', () => {
  it('returns recommendations applied when all managed assets are up to date', () => {
    expect(
      getRecommendationStatusFromContext(baseCapability(), [baseAsset()], {}, {}, {}, t).label,
    ).toBe('Recommendations applied');
  });

  it('returns out of sync when a demo asset is drifted', () => {
    expect(
      getRecommendationStatusFromContext(
        baseCapability(),
        [
          baseAsset(),
          baseAsset({
            asset: 'numa-topology',
            component: 'MachineConfig',
            path: 'active/machine-config/numa-topology.yaml.tpl',
          }),
        ],
        {},
        {},
        {},
        t,
      ),
    ).toMatchObject({
      kind: 'out-of-sync',
      label: 'Out of sync',
    });
  });

  it('returns applying recommendations while installation is in progress', () => {
    expect(
      getRecommendationStatusFromContext(
        baseCapability({ installStatus: 'installing' }),
        [baseAsset({ status: 'EXCLUDED' })],
        {},
        {},
        {},
        t,
      ).label,
    ).toBe('Applying recommendations…');
  });
});

describe('getCapabilityRecommendationStatus', () => {
  it('returns not applicable for missing capabilities', () => {
    expect(
      getCapabilityRecommendationStatus(
        baseCapability({ installStatus: 'missing' }),
        undefined,
        undefined,
        undefined,
        t,
      ).kind,
    ).toBe('not-applicable');
  });
});
