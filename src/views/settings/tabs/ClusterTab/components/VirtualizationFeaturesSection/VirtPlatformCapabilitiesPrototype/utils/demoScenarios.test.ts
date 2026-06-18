import { TFunction } from 'i18next';

import { NMSTATE_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { CapabilityId, PLATFORM_CAPABILITY_IDS } from './capabilityIds';
import { DemoScenario, DemoScenarioId, getDemoScenarios } from './demoScenarios';
import { getCapabilitySummaryText } from './getCapabilitySummaryText';
import { resolveCapabilityAutopilotEnabled } from './resolveCapabilityAutopilotEnabled';
import { resolveScenarioAutopilotById } from './resolveScenarioAutopilotById';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const CAPABILITY_IDS: CapabilityId[] = [...PLATFORM_CAPABILITY_IDS];
const CAPABILITY_TOTAL = CAPABILITY_IDS.length;

type CardAutopilotUi = 'managed' | 'opted-out' | 'unavailable';

const getCardAutopilotUi = (
  installStatus: CapabilityInstallStatus,
  autopilotEnabled: boolean,
): CardAutopilotUi => {
  if (installStatus === 'installing' || installStatus === 'degraded') {
    return 'unavailable';
  }
  return autopilotEnabled ? 'managed' : 'opted-out';
};

const buildInventoryItems = (
  scenario: DemoScenario,
  autopilotById: Record<CapabilityId, boolean>,
): CapabilityInventoryItem[] =>
  CAPABILITY_IDS.map((id) => {
    const installStatus = scenario.statusByCapability[id];
    return {
      autopilotEnabled: resolveCapabilityAutopilotEnabled(
        installStatus,
        autopilotById,
        id,
        scenario.isGlobalAutopilotEnabled ?? true,
      ),
      description: '',
      helpBody: '',
      id,
      installStatus,
      operators: [],
      title: id,
    };
  });

type ScenarioExpectation = {
  cardUiById?: Partial<Record<CapabilityId, CardAutopilotUi>>;
  degradedCount: number;
  healthyCount: number;
  preferenceOnCount: number;
  summaryIncludes: string;
};

const getScenario = (id: DemoScenarioId): DemoScenario => {
  const scenario = getDemoScenarios(t).find((item) => item.id === id);
  if (!scenario) {
    throw new Error(`Missing scenario ${id}`);
  }
  return scenario;
};

const assertScenario = (id: DemoScenarioId, expected: ScenarioExpectation) => {
  const scenario = getScenario(id);
  const autopilotById = resolveScenarioAutopilotById(scenario);
  const items = buildInventoryItems(scenario, autopilotById);
  const summary = getCapabilitySummaryText(items, t);

  expect(items.filter((item) => item.installStatus === 'healthy').length).toBe(
    expected.healthyCount,
  );
  expect(items.filter((item) => item.installStatus === 'degraded').length).toBe(
    expected.degradedCount,
  );
  expect(items.filter((item) => item.autopilotEnabled).length).toBe(expected.preferenceOnCount);
  expect(summary).toContain(expected.summaryIncludes);

  CAPABILITY_IDS.forEach((capabilityId) => {
    const item = items.find((entry) => entry.id === capabilityId);
    const expectedCardUi = expected.cardUiById?.[capabilityId];
    if (!item || !expectedCardUi) {
      return;
    }
    expect(getCardAutopilotUi(item.installStatus, item.autopilotEnabled)).toBe(expectedCardUi);
  });
};

describe('demoScenarios', () => {
  it.each<[DemoScenarioId, ScenarioExpectation]>([
    [
      'ha-alternative-demo',
      {
        cardUiById: {
          'high-availability': 'managed',
          'host-network': 'managed',
        },
        degradedCount: 0,
        healthyCount: CAPABILITY_TOTAL - 1,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'live',
      {
        degradedCount: 0,
        healthyCount: 0,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: 'managed by autopilot',
      },
    ],
    [
      'all-missing-autopilot-off',
      {
        degradedCount: 0,
        healthyCount: 0,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: 'managed by autopilot',
      },
    ],
    [
      'all-healthy-autopilot-off',
      {
        cardUiById: { 'vm-migration': 'opted-out' },
        degradedCount: 0,
        healthyCount: CAPABILITY_TOTAL,
        preferenceOnCount: 0,
        summaryIncludes: 'opted out',
      },
    ],
    [
      'partial-autopilot-off',
      {
        cardUiById: {
          'host-network': 'managed',
          'local-storage': 'managed',
          'sandboxed-containers': 'opted-out',
        },
        degradedCount: 0,
        healthyCount: 7,
        preferenceOnCount: 8,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'disconnected-incomplete-catalog',
      {
        cardUiById: {
          'host-network': 'managed',
          'local-storage': 'managed',
        },
        degradedCount: 0,
        healthyCount: 7,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'no-permissions-autopilot-off',
      {
        degradedCount: 0,
        healthyCount: 7,
        preferenceOnCount: 8,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'all-healthy-autopilot-on',
      {
        cardUiById: { 'vm-migration': 'managed' },
        degradedCount: 0,
        healthyCount: CAPABILITY_TOTAL,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: 'All {{total}} capabilities are active',
      },
    ],
    [
      'custom-all-recommended',
      {
        cardUiById: { 'load-balancing': 'managed', numa: 'managed' },
        degradedCount: 0,
        healthyCount: CAPABILITY_TOTAL,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: 'All {{total}} capabilities are active',
      },
    ],
    [
      'all-healthy-needs-operator-config',
      {
        degradedCount: 0,
        healthyCount: CAPABILITY_TOTAL,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: 'All {{total}} capabilities are active',
      },
    ],
    [
      'partial-autopilot-on-no-permissions',
      {
        degradedCount: 0,
        healthyCount: 7,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'no-permissions-autopilot-on',
      {
        degradedCount: 0,
        healthyCount: CAPABILITY_TOTAL,
        preferenceOnCount: CAPABILITY_TOTAL,
        summaryIncludes: 'All {{total}} capabilities are active',
      },
    ],
    [
      'degraded-autopilot-on',
      {
        cardUiById: {
          'high-availability': 'unavailable',
          'host-network': 'managed',
          'virtualization-dashboards': 'unavailable',
          'vm-migration': 'managed',
        },
        degradedCount: 2,
        healthyCount: 1,
        preferenceOnCount: 9,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'degraded-autopilot-off',
      {
        cardUiById: {
          'host-network': 'managed',
          'virtualization-dashboards': 'unavailable',
          'vm-migration': 'opted-out',
        },
        degradedCount: 2,
        healthyCount: 1,
        preferenceOnCount: 1,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'installing',
      {
        cardUiById: {
          'host-network': 'managed',
          'virtualization-dashboards': 'unavailable',
          'vm-migration': 'unavailable',
        },
        degradedCount: 0,
        healthyCount: 1,
        preferenceOnCount: 9,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'partial-ha-host-installing',
      {
        cardUiById: {
          'high-availability': 'unavailable',
          'host-network': 'unavailable',
        },
        degradedCount: 0,
        healthyCount: 0,
        preferenceOnCount: 9,
        summaryIncludes: '{{installing}} of {{total}} capabilities are installing',
      },
    ],
    [
      'partial-ha-host-installed',
      {
        cardUiById: {
          'high-availability': 'managed',
          'host-network': 'managed',
        },
        degradedCount: 0,
        healthyCount: 2,
        preferenceOnCount: 11,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
  ])('scenario %s matches expected UI state', (id, expected) => {
    assertScenario(id, expected);
  });

  it('opens custom selection and pre-aligns drift demo assets for custom-all-recommended', () => {
    const scenario = getScenario('custom-all-recommended');

    expect(scenario.defaultBundleInstallMode).toBe('advanced');
    expect(scenario.includeConditionalAssetsWhenHealthy).toBe(true);
    expect(scenario.prealignedManagedAssetsById?.numa?.['numa-topology']).toBe(true);
    expect(
      scenario.prealignedManagedAssetsById?.['load-balancing']?.['descheduler-loadaware'],
    ).toBe(true);
    expect(scenario.statusByCapability.numa).toBe('healthy');
  });

  it('seeds NMState manual configuration demo scenarios', () => {
    const newRecScenario = getScenario('ha-nmstate-manual-new-rec');
    const ignoredScenario = getScenario('ha-nmstate-manual-ignored');
    const reappliedScenario = getScenario('ha-nmstate-reapplied');

    expect(newRecScenario.defaultBundleInstallMode).toBe('advanced');
    expect(
      newRecScenario.seedDisabledOperatorsById?.['host-network']?.[NMSTATE_OPERATOR_NAME],
    ).toBe(true);
    expect(newRecScenario.seedIgnoredOperatorRecommendations).toBeUndefined();
    expect(ignoredScenario.seedIgnoredOperatorRecommendations?.['host-network']).toEqual([
      NMSTATE_OPERATOR_NAME,
    ]);
    expect(reappliedScenario.seedDisabledOperatorsById).toBeUndefined();
    expect(newRecScenario.statusByCapability['high-availability']).toBe('healthy');
    expect(newRecScenario.statusByCapability['host-network']).toBe('healthy');
  });

  it('lists HA and host network partial install demo scenarios', () => {
    const installingScenario = getScenario('partial-ha-host-installing');
    const installedScenario = getScenario('partial-ha-host-installed');

    expect(installingScenario.statusByCapability['high-availability']).toBe('installing');
    expect(installingScenario.statusByCapability['host-network']).toBe('installing');
    expect(installingScenario.statusByCapability['vm-migration']).toBe('missing');
    expect(installedScenario.statusByCapability['high-availability']).toBe('healthy');
    expect(installedScenario.statusByCapability['host-network']).toBe('healthy');
  });

  it('requires disconnected preflight for incomplete catalog scenario', () => {
    const scenario = getScenario('disconnected-incomplete-catalog');

    expect(scenario.requiresDisconnectedPreflight).toBe(true);
    expect(scenario.statusByCapability['virtualization-dashboards']).toBe('missing');
    expect(scenario.statusByCapability['host-network']).toBe('healthy');
  });

  it('lists mock additional configuration for the all-installed demo scenario', () => {
    const scenario = getScenario('all-healthy-needs-operator-config');

    expect(scenario.statusByCapability['load-balancing']).toBe('healthy');
    expect(scenario.operatorAdditionalConfigPending).toEqual(['cluster-kube-descheduler-operator']);
  });

  it('keeps cluster autopilot on while allowing per-capability opt-out', () => {
    const scenario = getScenario('all-healthy-autopilot-off');
    const autopilotById = resolveScenarioAutopilotById(scenario);

    expect(autopilotById['virtualization-dashboards']).toBe(false);
    expect(scenario.isGlobalAutopilotEnabled).toBe(true);
    expect(CAPABILITY_IDS.every((capabilityId) => autopilotById[capabilityId] === false)).toBe(
      true,
    );
  });
});
