import { TFunction } from 'i18next';

import { NUMARESOURCES_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import {
  getOperatorRecommendedConfigurationDisplay,
  getSettingRecommendedConfigurationDisplay,
} from './getRecommendedConfigurationDisplay';
import { CapabilityInventoryItem } from './types';

const t = ((key: string, options?: Record<string, unknown>) => {
  if (!options) {
    return key;
  }

  return Object.entries(options).reduce(
    (result, [name, value]) => result.replace(`{{${name}}}`, String(value)),
    key,
  );
}) as TFunction;

const healthyCapability = (
  overrides: Partial<CapabilityInventoryItem> = {},
): CapabilityInventoryItem =>
  ({
    autopilotEnabled: true,
    id: 'numa',
    installStatus: 'healthy',
    operators: [NUMARESOURCES_OPERATOR_NAME],
    title: 'NUMA-aware scheduling',
    ...overrides,
  } as CapabilityInventoryItem);

const baseAsset = (overrides: Partial<ResolvedAutopilotAsset> = {}): ResolvedAutopilotAsset => ({
  asset: 'numaresources-operator',
  component: 'NUMAResources',
  operatorName: NUMARESOURCES_OPERATOR_NAME,
  path: 'active/numa/operator.yaml.tpl',
  status: 'INCLUDED',
  ...overrides,
});

describe('getRecommendedConfigurationDisplay', () => {
  it('returns applied setting counts at operator level', () => {
    const display = getOperatorRecommendedConfigurationDisplay(
      healthyCapability(),
      'healthy',
      [baseAsset(), baseAsset({ asset: 'node-health-check', component: 'NodeHealthCheck' })],
      {},
      {},
      {},
      t,
    );

    expect(display.kind).toBe('applied');
    expect(display.label).toBe('Applied (2/2)');
  });

  it('returns out of sync setting counts at operator level', () => {
    const display = getOperatorRecommendedConfigurationDisplay(
      healthyCapability(),
      'healthy',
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
      undefined,
      t,
    );

    expect(display.kind).toBe('out-of-sync');
    expect(display.label).toBe('Out of sync (1/2)');
  });

  it('returns single setting labels without counts', () => {
    expect(getSettingRecommendedConfigurationDisplay('aligned', t).label).toBe('Applied');
    expect(getSettingRecommendedConfigurationDisplay('drifted', t).label).toBe('Out of sync');
  });
});
