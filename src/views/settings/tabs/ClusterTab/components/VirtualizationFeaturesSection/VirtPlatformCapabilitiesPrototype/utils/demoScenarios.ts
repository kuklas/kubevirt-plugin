import { TFunction } from 'i18next';

import { CapabilityId, CapabilityInstallStatus } from './types';

export type DemoScenarioId =
  | 'all-healthy-autopilot-off'
  | 'all-healthy'
  | 'all-missing-autopilot-on'
  | 'all-missing'
  | 'degraded-mixed'
  | 'installing'
  | 'live'
  | 'loading'
  | 'partial-autopilot-off'
  | 'partial'
  | 'permissions-all'
  | 'permissions-none';

export type DemoScenario = {
  autopilotById?: Partial<Record<CapabilityId, boolean>>;
  /** Internal demo only: overrides cluster RBAC for autopilot and card controls. */
  canManageAutopilot?: boolean;
  description: string;
  id: DemoScenarioId;
  label: string;
  loaded: boolean;
  savedAutopilotById?: Partial<Record<CapabilityId, boolean>>;
  statusByCapability: Record<CapabilityId, CapabilityInstallStatus>;
};

const allCapabilityIds: CapabilityId[] = [
  'observability',
  'network-observability',
  'host-network',
  'high-availability',
  'load-balancing',
];

const allMissing = (): Record<CapabilityId, CapabilityInstallStatus> =>
  allCapabilityIds.reduce(
    (acc, id) => ({ ...acc, [id]: 'missing' }),
    {} as Record<CapabilityId, CapabilityInstallStatus>,
  );

const partialInstallStatus = (): Record<CapabilityId, CapabilityInstallStatus> => ({
  ...allMissing(),
  'host-network': 'healthy',
  observability: 'healthy',
});

const allAutopilotOn = (): Record<CapabilityId, boolean> =>
  allCapabilityIds.reduce(
    (acc, id) => ({ ...acc, [id]: true }),
    {} as Record<CapabilityId, boolean>,
  );

const allAutopilotOff = (): Record<CapabilityId, boolean> =>
  allCapabilityIds.reduce(
    (acc, id) => ({ ...acc, [id]: false }),
    {} as Record<CapabilityId, boolean>,
  );

export const getDemoScenarios = (t: TFunction): DemoScenario[] => [
  {
    description: t('Uses real operator state from your cluster.'),
    id: 'live',
    label: t('Live cluster data'),
    loaded: true,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOff(),
    description: t(
      'Greenfield: all missing, autopilot off — turn on autopilot next to Platform capabilities or per card, then Install all.',
    ),
    id: 'all-missing',
    label: t('All not installed'),
    loaded: true,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'Greenfield install path: autopilot on next to Platform capabilities, then Install all.',
    ),
    id: 'all-missing-autopilot-on',
    label: t('All missing, autopilot on'),
    loaded: true,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t('Migration: two active, three missing — autopilot on, then Install missing.'),
    id: 'partial',
    label: t('Partially installed'),
    loaded: true,
    statusByCapability: partialInstallStatus(),
  },
  {
    autopilotById: allAutopilotOff(),
    description: t('Partial bundle with manual control: autopilot off for all capabilities.'),
    id: 'partial-autopilot-off',
    label: t('Partial, autopilot off'),
    loaded: true,
    statusByCapability: partialInstallStatus(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'Steady state: all active, autopilot on — card toggles read-only; success alert only.',
    ),
    id: 'all-healthy',
    label: t('All active'),
    loaded: true,
    statusByCapability: allCapabilityIds.reduce(
      (acc, id) => ({ ...acc, [id]: 'healthy' }),
      {} as Record<CapabilityId, CapabilityInstallStatus>,
    ),
  },
  {
    description: t(
      'Bundle install running — installing cards show Autopilot unavailable; no install alert.',
    ),
    id: 'installing',
    label: t('Installing in progress'),
    loaded: true,
    statusByCapability: {
      ...allMissing(),
      'host-network': 'healthy',
      'network-observability': 'installing',
      observability: 'installing',
    },
  },
  {
    description: t('Section alert + card badges when operators fail or need attention.'),
    id: 'degraded-mixed',
    label: t('Needs attention'),
    loaded: true,
    statusByCapability: {
      ...allMissing(),
      'high-availability': 'degraded',
      'host-network': 'healthy',
      'network-observability': 'degraded',
      observability: 'healthy',
    },
  },
  {
    autopilotById: allAutopilotOff(),
    description: t('Steady state with manual control: autopilot off.'),
    id: 'all-healthy-autopilot-off',
    label: t('All active, autopilot off'),
    loaded: true,
    statusByCapability: allCapabilityIds.reduce(
      (acc, id) => ({ ...acc, [id]: 'healthy' }),
      {} as Record<CapabilityId, CapabilityInstallStatus>,
    ),
  },
  {
    description: t('Resources still loading — skeleton placeholder.'),
    id: 'loading',
    label: t('Loading'),
    loaded: false,
    statusByCapability: allMissing(),
  },
  {
    canManageAutopilot: true,
    description: t(
      'Partially installed inventory with autopilot controls enabled (simulates full RBAC).',
    ),
    id: 'permissions-all',
    label: t('All permissions (demo)'),
    loaded: true,
    statusByCapability: partialInstallStatus(),
  },
  {
    canManageAutopilot: false,
    description: t(
      'Partially installed inventory with autopilot controls disabled and Insufficient permissions tooltips.',
    ),
    id: 'permissions-none',
    label: t('No permissions (demo)'),
    loaded: true,
    statusByCapability: partialInstallStatus(),
  },
];

export const DEFAULT_DEMO_SCENARIO_ID: DemoScenarioId = 'live';

export const getDemoScenarioById = (scenarios: DemoScenario[], id: DemoScenarioId): DemoScenario =>
  scenarios.find((scenario) => scenario.id === id) ?? scenarios[0];
