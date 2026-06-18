import { TFunction } from 'i18next';

import { getFeatureRecommendedSettingsDisplay } from './getFeatureRecommendedSettingsDisplay';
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

describe('getFeatureRecommendedSettingsDisplay', () => {
  it('returns custom configuration when feature autopilot is disabled', () => {
    expect(
      getFeatureRecommendedSettingsDisplay(
        baseCapability({ autopilotEnabled: false }),
        {},
        {},
        {},
        t,
      ),
    ).toMatchObject({
      color: 'green',
      kind: 'custom-configuration',
      label: 'Custom configuration',
    });
  });

  it('returns not applicable when operators are not installed', () => {
    expect(
      getFeatureRecommendedSettingsDisplay(
        baseCapability({ installStatus: 'missing' }),
        {},
        {},
        {},
        t,
      ),
    ).toMatchObject({
      kind: 'not-applicable',
      label: '—',
    });
  });

  it('returns applying when installation is in progress', () => {
    expect(
      getFeatureRecommendedSettingsDisplay(
        baseCapability({ installStatus: 'installing' }),
        {},
        {},
        {},
        t,
      ),
    ).toMatchObject({
      kind: 'applying',
      label: 'Applying…',
    });
  });
});
