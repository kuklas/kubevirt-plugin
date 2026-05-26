import { TFunction } from 'i18next';

import { CapabilityId, CapabilityInstallStatus } from './types';

export type DemoScenarioId =
  | 'all-healthy-autopilot-off'
  | 'all-healthy-autopilot-on'
  | 'all-missing-autopilot-off'
  | 'degraded-autopilot-off'
  | 'degraded-autopilot-on'
  | 'installing'
  | 'live'
  | 'loading'
  | 'no-permissions-autopilot-off'
  | 'no-permissions-autopilot-on'
  | 'partial-autopilot-off'
  | 'partial-autopilot-on-no-permissions';

export type DemoScenario = {
  autopilotById?: Partial<Record<CapabilityId, boolean>>;
  /** Internal demo only: overrides cluster RBAC for autopilot and card controls. */
  canManageAutopilot?: boolean;
  description: string;
  id: DemoScenarioId;
  /** Platform-level autopilot switch — independent of per-card toggle values. */
  isGlobalAutopilotEnabled?: boolean;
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

const allHealthy = (): Record<CapabilityId, CapabilityInstallStatus> =>
  allCapabilityIds.reduce(
    (acc, id) => ({ ...acc, [id]: 'healthy' }),
    {} as Record<CapabilityId, CapabilityInstallStatus>,
  );

/** Three capabilities active, two not installed (for partial-install demos). */
const threeHealthyTwoMissing = (): Record<CapabilityId, CapabilityInstallStatus> => ({
  'high-availability': 'missing',
  'host-network': 'healthy',
  'load-balancing': 'missing',
  'network-observability': 'healthy',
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
    description: t('Uses real operator install state and autopilot preferences from your cluster.'),
    id: 'live',
    isGlobalAutopilotEnabled: false,
    label: t('Live cluster data'),
    loaded: true,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOff(),
    description: t(
      'Nothing installed, autopilot off — install manually per card, or turn autopilot on to install all recommended capabilities.',
    ),
    id: 'all-missing-autopilot-off',
    isGlobalAutopilotEnabled: false,
    label: t('Nothing is installed (Autopilot off)'),
    loaded: true,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'All capabilities active; platform autopilot off — everything was installed and configured manually.',
    ),
    id: 'all-healthy-autopilot-off',
    isGlobalAutopilotEnabled: false,
    label: t('Everything is installed manually (Autopilot off)'),
    loaded: true,
    statusByCapability: allHealthy(),
  },
  {
    autopilotById: {
      'high-availability': false,
      'host-network': true,
      'load-balancing': false,
      'network-observability': true,
      observability: true,
    },
    description: t(
      'Three active, two missing, autopilot off — install the rest manually or turn on platform autopilot.',
    ),
    id: 'partial-autopilot-off',
    isGlobalAutopilotEnabled: false,
    label: t('Partially installed (Autopilot off)'),
    loaded: true,
    statusByCapability: threeHealthyTwoMissing(),
  },
  {
    autopilotById: {
      'high-availability': false,
      'host-network': true,
      'load-balancing': false,
      'network-observability': true,
      observability: true,
    },
    canManageAutopilot: false,
    description: t(
      'Autopilot off and insufficient permissions — active capabilities show enabled manually but controls are disabled.',
    ),
    id: 'no-permissions-autopilot-off',
    isGlobalAutopilotEnabled: false,
    label: t('Autopilot off (No permissions)'),
    loaded: true,
    statusByCapability: threeHealthyTwoMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'All capabilities active, autopilot on — card toggles read-only; platform manages recommended capabilities.',
    ),
    id: 'all-healthy-autopilot-on',
    isGlobalAutopilotEnabled: true,
    label: t('Autopilot on, all active'),
    loaded: true,
    statusByCapability: allHealthy(),
  },
  {
    autopilotById: allAutopilotOn(),
    canManageAutopilot: false,
    description: t(
      'Autopilot on but only part of the bundle is active and you lack permissions — managed state, no install or preference changes.',
    ),
    id: 'partial-autopilot-on-no-permissions',
    isGlobalAutopilotEnabled: true,
    label: t('Autopilot on, partially active'),
    loaded: true,
    statusByCapability: threeHealthyTwoMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    canManageAutopilot: false,
    description: t(
      'Autopilot on, all active, but insufficient permissions — toggles disabled; illustrates read-only managed state without edit rights.',
    ),
    id: 'no-permissions-autopilot-on',
    isGlobalAutopilotEnabled: true,
    label: t('No permissions (Autopilot on)'),
    loaded: true,
    statusByCapability: allHealthy(),
  },
  {
    autopilotById: allAutopilotOff(),
    description: t('Resources still loading — skeleton placeholder.'),
    id: 'loading',
    isGlobalAutopilotEnabled: false,
    label: t('Loading'),
    loaded: false,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'Autopilot on with degraded operators — header shows Needs attention; fix degraded cards before installing more.',
    ),
    id: 'degraded-autopilot-on',
    isGlobalAutopilotEnabled: true,
    label: t('Autopilot on: Needs attention'),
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
    autopilotById: {
      'high-availability': false,
      'host-network': true,
      'load-balancing': false,
      'network-observability': false,
      observability: true,
    },
    description: t(
      'Autopilot off with degraded operators — header shows Needs attention; remediate before installing more.',
    ),
    id: 'degraded-autopilot-off',
    isGlobalAutopilotEnabled: false,
    label: t('Autopilot off: Needs attention'),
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
    autopilotById: allAutopilotOn(),
    description: t(
      'Bundle install in progress — installing cards show Autopilot unavailable; active cards managed by autopilot.',
    ),
    id: 'installing',
    isGlobalAutopilotEnabled: true,
    label: t('Installing in progress'),
    loaded: true,
    statusByCapability: {
      ...allMissing(),
      'host-network': 'healthy',
      'network-observability': 'installing',
      observability: 'installing',
    },
  },
];

export const DEFAULT_DEMO_SCENARIO_ID: DemoScenarioId = 'live';

export const getDemoScenarioById = (scenarios: DemoScenario[], id: DemoScenarioId): DemoScenario =>
  scenarios.find((scenario) => scenario.id === id) ?? scenarios[0];
