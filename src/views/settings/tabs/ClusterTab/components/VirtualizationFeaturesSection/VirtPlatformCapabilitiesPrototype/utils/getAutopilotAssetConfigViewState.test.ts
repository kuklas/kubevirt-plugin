import { SANDBOXED_CONTAINERS_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { getAutopilotAssetConfigViewState } from './getAutopilotAssetConfigViewState';

const baseAsset = (overrides: Partial<ResolvedAutopilotAsset> = {}): ResolvedAutopilotAsset => ({
  asset: 'metallb-operator',
  component: 'MetalLB',
  operatorName: 'metallb-operator',
  path: 'active/metallb/operator.yaml.tpl',
  status: 'INCLUDED',
  ...overrides,
});

describe('getAutopilotAssetConfigViewState', () => {
  it('returns applied when autopilot manages an included asset with a snapshot', () => {
    expect(getAutopilotAssetConfigViewState(baseAsset(), true, true, {})).toBe('applied');
  });

  it('returns compare when asset is not yet included', () => {
    expect(
      getAutopilotAssetConfigViewState(baseAsset({ status: 'EXCLUDED' }), true, true, {}),
    ).toBe('compare');
  });

  it('returns compare when asset is opted out', () => {
    expect(
      getAutopilotAssetConfigViewState(baseAsset(), true, true, { 'metallb-operator': true }),
    ).toBe('compare');
  });

  it('returns compare for assets without curated snapshots', () => {
    expect(
      getAutopilotAssetConfigViewState(
        baseAsset({
          asset: 'sandboxed-containers-operator',
          operatorName: SANDBOXED_CONTAINERS_OPERATOR_NAME,
          status: 'EXCLUDED',
        }),
        true,
        true,
        {},
      ),
    ).toBe('compare');
  });
});
