import { TFunction } from 'i18next';

import { DemoScenario, DemoScenarioId, getDemoScenarios } from './demoScenarios';
import { getCapabilitySummaryText } from './getCapabilitySummaryText';
import { resolveCapabilityAutopilotEnabled } from './resolveCapabilityAutopilotEnabled';
import { resolveScenarioAutopilotById } from './resolveScenarioAutopilotById';
import { CapabilityId, CapabilityInstallStatus, CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const CAPABILITY_IDS: CapabilityId[] = [
  'observability',
  'network-observability',
  'host-network',
  'high-availability',
  'load-balancing',
];

type CardAutopilotUi = 'managed' | 'manual-off' | 'manual-on' | 'unavailable';

const getCardAutopilotUi = (
  installStatus: CapabilityInstallStatus,
  autopilotEnabled: boolean,
  isGlobalAutopilotEnabled: boolean,
  canManageAutopilot: boolean,
): CardAutopilotUi => {
  if (installStatus === 'installing' || installStatus === 'degraded') {
    return 'unavailable';
  }
  if (isGlobalAutopilotEnabled) {
    return 'managed';
  }
  return autopilotEnabled ? 'manual-on' : 'manual-off';
};

const buildInventoryItems = (
  scenario: DemoScenario,
  autopilotById: Record<CapabilityId, boolean>,
): CapabilityInventoryItem[] =>
  CAPABILITY_IDS.map((id) => {
    const installStatus = scenario.statusByCapability[id];
    return {
      autopilotEnabled: resolveCapabilityAutopilotEnabled(installStatus, autopilotById, id),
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
  collapsedBadge: 'Autopilot managed' | 'Manual configuration';
  degradedCount: number;
  globalAutopilot: boolean;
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
  const isGlobalAutopilotEnabled = scenario.isGlobalAutopilotEnabled ?? false;
  const canManageAutopilot = scenario.canManageAutopilot !== false;
  const items = buildInventoryItems(scenario, autopilotById);
  const summary = getCapabilitySummaryText(items, isGlobalAutopilotEnabled, t);

  expect(isGlobalAutopilotEnabled).toBe(expected.globalAutopilot);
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
    expect(
      getCardAutopilotUi(
        item.installStatus,
        item.autopilotEnabled,
        isGlobalAutopilotEnabled,
        canManageAutopilot,
      ),
    ).toBe(expectedCardUi);
  });

  const collapsedBadge = isGlobalAutopilotEnabled ? 'Autopilot managed' : 'Manual configuration';
  expect(collapsedBadge).toBe(expected.collapsedBadge);
};

describe('demoScenarios', () => {
  it.each<[DemoScenarioId, ScenarioExpectation]>([
    [
      'live',
      {
        collapsedBadge: 'Manual configuration',
        degradedCount: 0,
        globalAutopilot: false,
        healthyCount: 0,
        preferenceOnCount: 0,
        summaryIncludes: 'No capabilities are active yet',
      },
    ],
    [
      'all-missing-autopilot-off',
      {
        cardUiById: {
          'high-availability': 'manual-off',
          'host-network': 'manual-off',
          'load-balancing': 'manual-off',
          'network-observability': 'manual-off',
          observability: 'manual-off',
        },
        collapsedBadge: 'Manual configuration',
        degradedCount: 0,
        globalAutopilot: false,
        healthyCount: 0,
        preferenceOnCount: 0,
        summaryIncludes: 'No capabilities are active yet',
      },
    ],
    [
      'all-healthy-autopilot-off',
      {
        cardUiById: {
          'high-availability': 'manual-on',
          'host-network': 'manual-on',
          'load-balancing': 'manual-on',
          'network-observability': 'manual-on',
          observability: 'manual-on',
        },
        collapsedBadge: 'Manual configuration',
        degradedCount: 0,
        globalAutopilot: false,
        healthyCount: 5,
        preferenceOnCount: 5,
        summaryIncludes: 'All {{total}} capabilities are active',
      },
    ],
    [
      'partial-autopilot-off',
      {
        cardUiById: {
          'high-availability': 'manual-off',
          'host-network': 'manual-on',
          'load-balancing': 'manual-off',
          'network-observability': 'manual-on',
          observability: 'manual-on',
        },
        collapsedBadge: 'Manual configuration',
        degradedCount: 0,
        globalAutopilot: false,
        healthyCount: 3,
        preferenceOnCount: 3,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'no-permissions-autopilot-off',
      {
        cardUiById: {
          'high-availability': 'manual-off',
          'host-network': 'manual-on',
          'load-balancing': 'manual-off',
          'network-observability': 'manual-on',
          observability: 'manual-on',
        },
        collapsedBadge: 'Manual configuration',
        degradedCount: 0,
        globalAutopilot: false,
        healthyCount: 3,
        preferenceOnCount: 3,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'all-healthy-autopilot-on',
      {
        cardUiById: {
          'high-availability': 'managed',
          'host-network': 'managed',
          'load-balancing': 'managed',
          'network-observability': 'managed',
          observability: 'managed',
        },
        collapsedBadge: 'Autopilot managed',
        degradedCount: 0,
        globalAutopilot: true,
        healthyCount: 5,
        preferenceOnCount: 5,
        summaryIncludes: 'All {{total}} capabilities are active',
      },
    ],
    [
      'partial-autopilot-on-no-permissions',
      {
        cardUiById: {
          'high-availability': 'managed',
          'host-network': 'managed',
          'load-balancing': 'managed',
          'network-observability': 'managed',
          observability: 'managed',
        },
        collapsedBadge: 'Autopilot managed',
        degradedCount: 0,
        globalAutopilot: true,
        healthyCount: 3,
        preferenceOnCount: 5,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'no-permissions-autopilot-on',
      {
        cardUiById: {
          'high-availability': 'managed',
          'host-network': 'managed',
          'load-balancing': 'managed',
          'network-observability': 'managed',
          observability: 'managed',
        },
        collapsedBadge: 'Autopilot managed',
        degradedCount: 0,
        globalAutopilot: true,
        healthyCount: 5,
        preferenceOnCount: 5,
        summaryIncludes: 'All {{total}} capabilities are active',
      },
    ],
    [
      'degraded-autopilot-on',
      {
        cardUiById: {
          'high-availability': 'unavailable',
          'host-network': 'managed',
          'load-balancing': 'managed',
          'network-observability': 'unavailable',
          observability: 'managed',
        },
        collapsedBadge: 'Autopilot managed',
        degradedCount: 2,
        globalAutopilot: true,
        healthyCount: 2,
        preferenceOnCount: 3,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'degraded-autopilot-off',
      {
        cardUiById: {
          'high-availability': 'unavailable',
          'host-network': 'manual-on',
          'load-balancing': 'manual-off',
          'network-observability': 'unavailable',
          observability: 'manual-on',
        },
        collapsedBadge: 'Manual configuration',
        degradedCount: 2,
        globalAutopilot: false,
        healthyCount: 2,
        preferenceOnCount: 2,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
    [
      'installing',
      {
        cardUiById: {
          'high-availability': 'managed',
          'host-network': 'managed',
          'load-balancing': 'managed',
          'network-observability': 'unavailable',
          observability: 'unavailable',
        },
        collapsedBadge: 'Autopilot managed',
        degradedCount: 0,
        globalAutopilot: true,
        healthyCount: 1,
        preferenceOnCount: 3,
        summaryIncludes: '{{active}} of {{total}} capabilities are active',
      },
    ],
  ])('scenario %s matches expected UI state', (id, expected) => {
    assertScenario(id, expected);
  });

  it('does not treat all manual card toggles as global autopilot on', () => {
    const scenario = getScenario('all-healthy-autopilot-off');
    const autopilotById = resolveScenarioAutopilotById(scenario);

    expect(autopilotById.observability).toBe(true);
    expect(scenario.isGlobalAutopilotEnabled).toBe(false);
    expect(CAPABILITY_IDS.every((id) => autopilotById[id])).toBe(true);
  });
});
