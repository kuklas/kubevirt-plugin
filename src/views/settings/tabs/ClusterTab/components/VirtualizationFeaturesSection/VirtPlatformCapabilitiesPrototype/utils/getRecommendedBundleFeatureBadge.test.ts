import { TFunction } from 'i18next';

import { getRecommendedBundleFeatureBadge } from './getRecommendedBundleFeatureBadge';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const baseCapability = (
  installStatus: CapabilityInventoryItem['installStatus'],
): CapabilityInventoryItem =>
  ({
    autopilotEnabled: true,
    description: '',
    helpBody: '',
    id: 'load-balancing',
    installStatus,
    operators: [],
    title: 'Load balancing',
  } as CapabilityInventoryItem);

describe('getRecommendedBundleFeatureBadge', () => {
  it('uses install status labels instead of catalog inclusion copy', () => {
    expect(getRecommendedBundleFeatureBadge(baseCapability('missing'), t).text).toBe(
      'Not installed',
    );
    expect(getRecommendedBundleFeatureBadge(baseCapability('healthy'), t).text).toBe('Installed');
    expect(getRecommendedBundleFeatureBadge(baseCapability('installing'), t).text).toBe(
      'Installing',
    );
    expect(getRecommendedBundleFeatureBadge(baseCapability('degraded'), t).text).toBe(
      'Needs attention',
    );
  });

  it('does not show Included for healthy autopilot-enabled capabilities', () => {
    const badge = getRecommendedBundleFeatureBadge(baseCapability('healthy'), t);

    expect(badge.text).not.toBe('Included');
    expect(badge.color).toBe('green');
  });
});
