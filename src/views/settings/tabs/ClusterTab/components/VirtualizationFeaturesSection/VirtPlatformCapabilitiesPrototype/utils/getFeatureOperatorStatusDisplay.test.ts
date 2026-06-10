import { TFunction } from 'i18next';

import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';
import { getFeatureOperatorStatusDisplay } from './getFeatureOperatorStatusDisplay';
import { CapabilityInventoryItem } from './types';

const t = ((key: string, options?: Record<string, unknown>) => {
  if (options?.count !== undefined) {
    return `${key}:${options.count}`;
  }

  return key;
}) as TFunction;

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

const healthyOverview: CapabilityOperatorOverview = {
  alternativeCount: 0,
  failedCount: 0,
  installedCount: 2,
  installingCount: 0,
  missingCount: 0,
  status: 'healthy',
  totalCount: 2,
};

describe('getFeatureOperatorStatusDisplay', () => {
  it('returns healthy when all operators are healthy', () => {
    expect(getFeatureOperatorStatusDisplay(baseCapability(), healthyOverview, 0, t)).toMatchObject({
      subtitle: 'Healthy',
      tone: 'success',
    });
  });

  it('returns muted dash when operators are missing', () => {
    expect(
      getFeatureOperatorStatusDisplay(
        baseCapability({ installStatus: 'missing' }),
        { ...healthyOverview, installedCount: 0, missingCount: 2, status: 'missing' },
        2,
        t,
      ),
    ).toMatchObject({
      subtitle: '—',
      tone: 'muted',
    });
  });

  it('returns needs attention with view action when operators failed', () => {
    expect(
      getFeatureOperatorStatusDisplay(
        baseCapability({ installStatus: 'degraded' }),
        { ...healthyOverview, failedCount: 1, status: 'degraded' },
        0,
        t,
      ),
    ).toMatchObject({
      action: 'view',
      subtitle: 'Needs attention',
      tone: 'danger',
    });
  });

  it('returns needs attention when operators are installing', () => {
    expect(
      getFeatureOperatorStatusDisplay(
        baseCapability({ installStatus: 'installing' }),
        { ...healthyOverview, installingCount: 1, status: 'installing' },
        0,
        t,
      ),
    ).toMatchObject({
      subtitle: 'Needs attention',
      tone: 'warning',
    });
  });

  it('returns healthy when all operators use alternatives', () => {
    expect(
      getFeatureOperatorStatusDisplay(
        baseCapability(),
        {
          ...healthyOverview,
          alternativeCount: 2,
          installedCount: 0,
        },
        0,
        t,
      ),
    ).toMatchObject({
      helpText: 'All required operators are satisfied by alternative solutions.',
      subtitle: 'Healthy',
      tone: 'success',
    });
  });
});
