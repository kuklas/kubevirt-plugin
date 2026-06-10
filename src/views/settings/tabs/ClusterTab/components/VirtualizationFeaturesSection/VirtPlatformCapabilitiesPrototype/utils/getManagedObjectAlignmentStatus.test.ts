import { TFunction } from 'i18next';

import { NODE_HEALTH_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import {
  getManagedObjectAlignmentStatus,
  getManagedObjectAlignmentStatusLabel,
} from './getManagedObjectAlignmentStatus';

const t = ((key: string) => key) as TFunction;

const baseAsset = (overrides: Partial<ResolvedAutopilotAsset> = {}): ResolvedAutopilotAsset => ({
  asset: 'node-health-check',
  component: 'NodeHealthCheck',
  operatorName: NODE_HEALTH_OPERATOR_NAME,
  path: 'active/nhc/default.yaml.tpl',
  status: 'INCLUDED',
  ...overrides,
});

describe('getManagedObjectAlignmentStatusLabel', () => {
  it('returns full alignment labels', () => {
    expect(getManagedObjectAlignmentStatusLabel('aligned', t)).toBe('Applied');
    expect(getManagedObjectAlignmentStatusLabel('drifted', t)).toBe('Out of sync');
  });
});

describe('getManagedObjectAlignmentStatus', () => {
  it('returns aligned for included managed demo assets not marked as drifted', () => {
    expect(getManagedObjectAlignmentStatus(baseAsset(), true, true, {})).toBe('aligned');
    expect(
      getManagedObjectAlignmentStatus(
        baseAsset({
          asset: 'numaresources-operator',
          component: 'NUMAResources',
          path: 'active/numa/operator.yaml.tpl',
        }),
        true,
        true,
        {},
      ),
    ).toBe('aligned');
  });

  it('returns drifted for prototype demo assets marked as drifted', () => {
    expect(
      getManagedObjectAlignmentStatus(
        baseAsset({
          asset: 'descheduler-loadaware',
          component: 'KubeDescheduler',
          path: 'active/descheduler/recommended.yaml.tpl',
        }),
        true,
        true,
        {},
      ),
    ).toBe('drifted');

    expect(
      getManagedObjectAlignmentStatus(
        baseAsset({
          asset: 'numa-topology',
          component: 'MachineConfig',
          path: 'active/machine-config/numa-topology.yaml.tpl',
        }),
        true,
        true,
        {},
      ),
    ).toBe('drifted');
  });

  it('returns null when the asset is not included yet', () => {
    expect(
      getManagedObjectAlignmentStatus(baseAsset({ status: 'EXCLUDED' }), true, true, {}),
    ).toBeNull();
  });

  it('returns null when the asset is opted out', () => {
    expect(
      getManagedObjectAlignmentStatus(baseAsset(), true, true, { 'node-health-check': true }),
    ).toBeNull();
  });

  it('returns aligned when the user aligned a drifted demo asset', () => {
    expect(
      getManagedObjectAlignmentStatus(
        baseAsset({
          asset: 'numa-topology',
          component: 'MachineConfig',
          path: 'active/machine-config/numa-topology.yaml.tpl',
        }),
        true,
        true,
        {},
        { 'numa-topology': true },
      ),
    ).toBe('aligned');
  });
});
