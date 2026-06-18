import { resolveCapabilityAssetStates } from './resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from './types';

const baseCapability = (overrides: Partial<CapabilityInventoryItem>): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id: 'load-balancing',
  installStatus: 'healthy',
  operators: [],
  title: 'Load balancing',
  ...overrides,
});

describe('resolveCapabilityAssetStates', () => {
  it('marks all assets filtered when capability is opted out', () => {
    const assets = resolveCapabilityAssetStates(baseCapability({ autopilotEnabled: false }));
    expect(assets.every((asset) => asset.status === 'FILTERED')).toBe(true);
    expect(assets[0]?.reason).toBe('Root exclusion');
  });

  it('marks conditional assets excluded when capability is healthy', () => {
    const assets = resolveCapabilityAssetStates(baseCapability({}));
    const metallb = assets.find((asset) => asset.asset === 'metallb-operator');
    expect(metallb?.status).toBe('EXCLUDED');
    expect(metallb?.reason).toBe('Conditions not met');
  });

  it('marks drift demo conditional assets included when capability is healthy', () => {
    const assets = resolveCapabilityAssetStates(baseCapability({ id: 'numa' }));
    const numaTopology = assets.find((asset) => asset.asset === 'numa-topology');
    expect(numaTopology?.status).toBe('INCLUDED');
  });

  it('marks conditional assets included when healthy and demo flag is set', () => {
    const assets = resolveCapabilityAssetStates(baseCapability({}), undefined, undefined, {
      includeConditionalAssetsWhenHealthy: true,
    });
    const metallb = assets.find((asset) => asset.asset === 'metallb-operator');
    expect(metallb?.status).toBe('INCLUDED');
  });

  it('marks first asset as error when capability is degraded', () => {
    const assets = resolveCapabilityAssetStates(baseCapability({ installStatus: 'degraded' }));
    expect(assets[0]?.status).toBe('ERROR');
  });

  it('marks assets filtered when operator is opted out', () => {
    const assets = resolveCapabilityAssetStates(
      baseCapability({ id: 'load-balancing' }),
      undefined,
      { 'metallb-operator': true },
    );
    const metallb = assets.find((asset) => asset.asset === 'metallb-operator');
    expect(metallb?.status).toBe('FILTERED');
    expect(metallb?.reason).toBe('Operator opted out');
  });
});
