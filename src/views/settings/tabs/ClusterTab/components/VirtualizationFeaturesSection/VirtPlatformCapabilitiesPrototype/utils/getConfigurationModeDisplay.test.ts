import { TFunction } from 'i18next';

import { NMSTATE_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import {
  getFeatureConfigurationModeDisplay,
  getOperatorConfigurationModeDisplay,
} from './getConfigurationModeDisplay';
import { getFeatureEcosystemStatusDisplay } from './getFeatureEcosystemStatusDisplay';
import { getFeatureRecommendationRevision } from './getFeatureRecommendationRevision';
import { getOperatorRecommendationRevision } from './getOperatorRecommendationRevision';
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

describe('getFeatureEcosystemStatusDisplay', () => {
  it('returns Succeeded when all operators are healthy', () => {
    const display = getFeatureEcosystemStatusDisplay(
      baseCapability(),
      {
        alternativeCount: 0,
        failedCount: 0,
        installedCount: 1,
        installingCount: 0,
        missingCount: 0,
        status: 'healthy',
        totalCount: 1,
      },
      0,
      t,
    );

    expect(display.label).toBe('Succeeded');
    expect(display.variant).toBe('success');
  });
});

describe('getFeatureConfigurationModeDisplay', () => {
  it('returns Manual with review recommendation when all operators use custom configuration', () => {
    const capability = baseCapability({
      id: 'host-network',
      operators: [NMSTATE_OPERATOR_NAME],
    });
    const display = getFeatureConfigurationModeDisplay(
      capability,
      {},
      { [NMSTATE_OPERATOR_NAME]: true },
      {},
      t,
    );

    expect(display.mode).toBe('manual');
    expect(display.needsAttention).toBe(true);
    expect(display.attentionKind).toBe('new-recommendation');
    expect(display.showViewRecommendedSettings).toBe(true);
  });

  it('returns plain Manual when operator recommendations were ignored', () => {
    const capability = baseCapability({
      id: 'host-network',
      operators: [NMSTATE_OPERATOR_NAME],
    });
    const revision = getOperatorRecommendationRevision(capability.id, NMSTATE_OPERATOR_NAME);
    const display = getFeatureConfigurationModeDisplay(
      capability,
      {},
      { [NMSTATE_OPERATOR_NAME]: true },
      {},
      t,
      undefined,
      undefined,
      { [NMSTATE_OPERATOR_NAME]: revision },
    );

    expect(display.mode).toBe('manual');
    expect(display.needsAttention).toBe(false);
  });

  it('returns not-applicable when no operators are installed', () => {
    const display = getFeatureConfigurationModeDisplay(
      baseCapability({ installStatus: 'missing' }),
      {},
      {},
      {},
      t,
    );

    expect(display.mode).toBe('not-applicable');
    expect(display.needsAttention).toBe(false);
  });

  it('returns Mixed when operators use different configuration policies', () => {
    const capability = baseCapability({
      id: 'load-balancing',
      operators: ['cluster-kube-descheduler-operator', 'metallb-operator'],
    });
    const display = getFeatureConfigurationModeDisplay(
      capability,
      {},
      { 'cluster-kube-descheduler-operator': true },
      {},
      t,
    );

    expect(display.mode).toBe('mixed');
  });

  it('returns plain Manual when the recommendation was ignored', () => {
    const capability = baseCapability({ autopilotEnabled: false });
    const revision = getFeatureRecommendationRevision(capability);

    const display = getFeatureConfigurationModeDisplay(capability, {}, {}, {}, t, revision);

    expect(display.mode).toBe('manual');
    expect(display.needsAttention).toBe(false);
  });

  it('returns Manual with new recommendation attention when feature is opted out and not ignored', () => {
    const display = getFeatureConfigurationModeDisplay(
      baseCapability({ autopilotEnabled: false }),
      {},
      {},
      {},
      t,
    );

    expect(display.mode).toBe('manual');
    expect(display.needsAttention).toBe(true);
    expect(display.attentionDetail).toBe('New recommendation');
    expect(display.attentionKind).toBe('new-recommendation');
  });

  it('returns applying recommended configuration while operators are installing', () => {
    const display = getFeatureConfigurationModeDisplay(
      baseCapability({ installStatus: 'installing' }),
      {},
      {},
      {},
      t,
    );

    expect(display.mode).toBe('recommended');
    expect(display.needsAttention).toBe(true);
    expect(display.attentionKind).toBe('applying');
    expect(display.attentionDetail).toBe('Applying…');
  });

  it('returns Recommended with conflict attention when out of sync', () => {
    const display = getFeatureConfigurationModeDisplay(
      baseCapability({ installStatus: 'healthy' }),
      {},
      {},
      {},
      t,
    );

    expect(display.mode).toBe('recommended');
  });

  it('returns plain Recommended when drift demo assets are pre-aligned', () => {
    const display = getFeatureConfigurationModeDisplay(
      baseCapability({ id: 'numa' }),
      {},
      {},
      { 'numa-topology': true },
      t,
    );

    expect(display.mode).toBe('recommended');
    expect(display.needsAttention).toBe(false);
  });

  it('returns plain Recommended for conditional assets when demo flag is set', () => {
    const display = getFeatureConfigurationModeDisplay(
      baseCapability({ id: 'load-balancing' }),
      {},
      {},
      { 'descheduler-loadaware': true },
      t,
      undefined,
      { includeConditionalAssetsWhenHealthy: true },
    );

    expect(display.mode).toBe('recommended');
    expect(display.needsAttention).toBe(false);
    expect(display.showViewRecommendedSettings).toBeUndefined();
  });

  it('returns applying status for installing operators', () => {
    const display = getOperatorConfigurationModeDisplay(
      baseCapability({ installStatus: 'installing' }),
      {
        label: 'NMState',
        operatorName: 'kubernetes-nmstate-operator',
        status: 'installing',
        usingAlternativeSolution: false,
      },
      true,
      [],
      {},
      {},
      {},
      t,
    );

    expect(display.mode).toBe('recommended');
    expect(display.attentionKind).toBe('applying');
  });

  it('returns Manual with new recommendation attention for manual operators', () => {
    const capability = baseCapability({ id: 'host-network' });
    const display = getOperatorConfigurationModeDisplay(
      capability,
      {
        label: 'NMState',
        operatorName: NMSTATE_OPERATOR_NAME,
        status: 'healthy',
        usingAlternativeSolution: false,
      },
      false,
      [],
      {},
      { [NMSTATE_OPERATOR_NAME]: true },
      {},
      t,
    );

    expect(display.mode).toBe('manual');
    expect(display.needsAttention).toBe(true);
    expect(display.attentionKind).toBe('new-recommendation');
    expect(display.showViewRecommendedSettings).toBe(true);
  });

  it('returns plain Manual when the operator recommendation was ignored', () => {
    const capability = baseCapability({ id: 'host-network' });
    const revision = getOperatorRecommendationRevision(capability.id, NMSTATE_OPERATOR_NAME);
    const display = getOperatorConfigurationModeDisplay(
      capability,
      {
        label: 'NMState',
        operatorName: NMSTATE_OPERATOR_NAME,
        status: 'healthy',
        usingAlternativeSolution: false,
      },
      false,
      [],
      {},
      { [NMSTATE_OPERATOR_NAME]: true },
      {},
      t,
      revision,
    );

    expect(display.mode).toBe('manual');
    expect(display.needsAttention).toBe(false);
  });
});
