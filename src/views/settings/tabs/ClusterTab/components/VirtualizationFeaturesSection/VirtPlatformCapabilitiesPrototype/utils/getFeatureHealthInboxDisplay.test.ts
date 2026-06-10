import { TFunction } from 'i18next';

import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';
import {
  getFeatureConfigurationStatusDisplay,
  getFeatureHealthInboxDisplay,
} from './getFeatureHealthInboxDisplay';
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
  installedCount: 1,
  installingCount: 0,
  missingCount: 0,
  status: 'healthy',
  totalCount: 1,
};

describe('getFeatureHealthInboxDisplay', () => {
  it('returns up to date when operators and recommendations are healthy', () => {
    expect(
      getFeatureHealthInboxDisplay(
        baseCapability(),
        healthyOverview,
        { kind: 'applied', label: 'Recommendations applied' },
        0,
        t,
      ),
    ).toMatchObject({
      action: null,
      filterCategory: 'up-to-date',
      subtitle: 'Up to date',
      tone: 'success',
    });
  });

  it('returns install action when operators are missing', () => {
    expect(
      getFeatureHealthInboxDisplay(
        baseCapability({ installStatus: 'missing' }),
        { ...healthyOverview, installedCount: 0, missingCount: 1, status: 'missing' },
        { kind: 'not-applicable', label: '—' },
        1,
        t,
      ),
    ).toMatchObject({
      action: 'install',
      filterCategory: 'needs-action',
      subtitle: 'Not installed',
    });
  });

  it('returns muted dash for configuration status when operators are not installed', () => {
    expect(
      getFeatureConfigurationStatusDisplay(
        baseCapability({ installStatus: 'missing' }),
        { ...healthyOverview, installedCount: 0, missingCount: 1, status: 'missing' },
        { kind: 'not-applicable', label: '—' },
        1,
        t,
      ),
    ).toMatchObject({
      action: null,
      subtitle: '—',
      tone: 'muted',
    });
  });

  it('returns apply action when settings are out of sync', () => {
    expect(
      getFeatureHealthInboxDisplay(
        baseCapability(),
        healthyOverview,
        { driftCount: 1, kind: 'out-of-sync', label: 'Out of sync' },
        0,
        t,
      ),
    ).toMatchObject({
      action: 'apply',
      filterCategory: 'needs-action',
      subtitle: '1 setting differs from the recommendation',
    });
  });

  it('returns compound configuration status labels with tooltips', () => {
    expect(
      getFeatureConfigurationStatusDisplay(
        baseCapability(),
        healthyOverview,
        { kind: 'applied', label: 'Recommendations applied' },
        0,
        t,
      ),
    ).toMatchObject({
      helpText: 'Required operators are healthy and all recommended settings match.',
      statusCategoryLabel: 'Healthy',
      statusDetailLabel: 'In sync',
      subtitle: 'In sync',
      tone: 'success',
    });

    expect(
      getFeatureConfigurationStatusDisplay(
        baseCapability(),
        healthyOverview,
        { driftCount: 2, kind: 'out-of-sync', label: 'Out of sync' },
        0,
        t,
      ),
    ).toMatchObject({
      action: 'apply',
      helpText: 'Operators are healthy, but {{count}} settings differ from the recommendation.:2',
      statusCategoryLabel: 'Needs attention',
      statusDetailLabel: 'Out of sync',
      subtitle: 'Out of sync',
      tone: 'warning',
    });

    expect(
      getFeatureConfigurationStatusDisplay(
        baseCapability({ installStatus: 'degraded' }),
        { ...healthyOverview, failedCount: 1, status: 'degraded' },
        { kind: 'needs-attention', label: 'Needs attention' },
        0,
        t,
      ),
    ).toMatchObject({
      action: 'view',
      statusCategoryLabel: 'Needs attention',
      statusDetailLabel: 'Operator failed',
      subtitle: 'Operator failed',
      tone: 'danger',
    });
  });
});
