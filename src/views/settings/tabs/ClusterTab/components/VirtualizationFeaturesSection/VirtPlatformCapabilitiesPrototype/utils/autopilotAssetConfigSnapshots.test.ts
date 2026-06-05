import {
  LOKI_OPERATOR_NAME,
  NMSTATE_OPERATOR_NAME,
  SANDBOXED_CONTAINERS_OPERATOR_NAME,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { getAutopilotAssetConfigSnapshot } from './autopilotAssetConfigSnapshots';
import { ResolvedAutopilotAsset } from './autopilotAssetTypes';

const baseAsset = (overrides: Partial<ResolvedAutopilotAsset> = {}): ResolvedAutopilotAsset => ({
  asset: 'sandboxed-containers-operator',
  component: 'SandboxedContainers',
  operatorName: SANDBOXED_CONTAINERS_OPERATOR_NAME,
  path: 'active/sandboxed/operator.yaml.tpl',
  status: 'EXCLUDED',
  ...overrides,
});

describe('getAutopilotAssetConfigSnapshot', () => {
  it('builds fallback desired state for assets without curated snapshots', () => {
    const snapshot = getAutopilotAssetConfigSnapshot(baseAsset());

    expect(snapshot.after).toContain('active/sandboxed/operator.yaml.tpl');
    expect(snapshot.before).toContain('No SandboxedContainers on the cluster today');
  });

  it('shows opt-out annotation as current state when filtered', () => {
    const snapshot = getAutopilotAssetConfigSnapshot(
      baseAsset({
        asset: 'nmstate-operator',
        component: 'NMState',
        operatorName: NMSTATE_OPERATOR_NAME,
        path: 'active/nmstate/operator.yaml.tpl',
        reason: 'Opted out',
        status: 'FILTERED',
      }),
    );

    expect(snapshot.before).toContain('platform.kubevirt.io/disabled-resources');
    expect(snapshot.after).toContain('kind: NMState');
  });

  it('uses curated not-installed before text for waiting assets', () => {
    const snapshot = getAutopilotAssetConfigSnapshot(
      baseAsset({
        asset: 'loki-operator',
        component: 'Loki',
        details: 'Operator CRD or subscription not present',
        operatorName: LOKI_OPERATOR_NAME,
        path: 'active/loki/subscription.yaml.tpl',
        reason: 'Conditions not met',
        status: 'EXCLUDED',
      }),
    );

    expect(snapshot.before).toContain('No LokiStack');
    expect(snapshot.after).toContain('kind: LokiStack');
  });
});
