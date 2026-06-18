import { TFunction } from 'i18next';

import {
  DESCHEDULER_OPERATOR_NAME,
  FENCE_AGENTS_OPERATOR_NAME,
  NMSTATE_OPERATOR_NAME,
  NODE_HEALTH_OPERATOR_NAME,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityId, PLATFORM_CAPABILITY_IDS } from './capabilityIds';
import { DRIFT_DEMO_PREALIGNED_MANAGED_ASSETS_BY_ID } from './managedObjectAlignmentDemo';
import { CapabilityInstallStatus } from './types';

export type DemoBundleInstallMode = 'advanced' | 'recommended';

export type DemoScenarioId =
  | 'all-healthy-autopilot-off'
  | 'all-healthy-autopilot-on'
  | 'all-healthy-needs-operator-config'
  | 'all-missing-autopilot-off'
  | 'custom-all-recommended'
  | 'degraded-autopilot-off'
  | 'degraded-autopilot-on'
  | 'disconnected-incomplete-catalog'
  | 'global-autopilot-off'
  | 'ha-alternative-demo'
  | 'ha-nmstate-manual-ignored'
  | 'ha-nmstate-manual-new-rec'
  | 'ha-nmstate-reapplied'
  | 'installing'
  | 'live'
  | 'loading'
  | 'no-permissions-autopilot-off'
  | 'no-permissions-autopilot-on'
  | 'partial-autopilot-off'
  | 'partial-autopilot-on-no-permissions'
  | 'partial-ha-host-installed'
  | 'partial-ha-host-installing';

export type DemoScenario = {
  alternativeOperatorsById?: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  autopilotById?: Partial<Record<CapabilityId, boolean>>;
  /** Internal demo only: overrides cluster RBAC for autopilot and card controls. */
  canManageAutopilot?: boolean;
  /** Opens install-choice UI on Custom selection instead of Virtualization bundle. */
  defaultBundleInstallMode?: DemoBundleInstallMode;
  description: string;
  id: DemoScenarioId;
  /** Demo: include optional conditional assets as applied when capabilities are healthy. */
  includeConditionalAssetsWhenHealthy?: boolean;
  /** Platform-level autopilot switch — independent of per-card toggle values. */
  isGlobalAutopilotEnabled?: boolean;
  label: string;
  loaded: boolean;
  /** Operators with real post-install configuration UI to surface in demo (e.g. descheduler threshold). */
  operatorAdditionalConfigPending?: VirtualizationFeatureOperators[];
  /** Managed objects marked aligned on scenario load (suppresses drift demo warnings). */
  prealignedManagedAssetsById?: Partial<Record<CapabilityId, Record<string, boolean>>>;
  /** Internal demo only: disconnected preflight checklist required before install. */
  requiresDisconnectedPreflight?: boolean;
  savedAutopilotById?: Partial<Record<CapabilityId, boolean>>;
  /** Operators using custom configuration when the scenario loads. */
  seedDisabledOperatorsById?: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  /** Operators that already ignored the current recommendation when the scenario loads. */
  seedIgnoredOperatorRecommendations?: Partial<
    Record<CapabilityId, VirtualizationFeatureOperators[]>
  >;
  statusByCapability: Record<CapabilityId, CapabilityInstallStatus>;
};

const allCapabilityIds: CapabilityId[] = [...PLATFORM_CAPABILITY_IDS];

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

const mostlyHealthyPartialMissing = (): Record<CapabilityId, CapabilityInstallStatus> => ({
  'backup-restore': 'missing',
  'high-availability': 'healthy',
  'host-network': 'healthy',
  'load-balancing': 'healthy',
  'local-storage': 'healthy',
  'multicluster-engine': 'healthy',
  'node-feature-discovery': 'missing',
  numa: 'healthy',
  'sandboxed-containers': 'missing',
  'virtualization-dashboards': 'missing',
  'vm-migration': 'healthy',
});

const partialMissingWithHaHostInstalling = (): Record<CapabilityId, CapabilityInstallStatus> => ({
  ...allMissing(),
  'high-availability': 'installing',
  'host-network': 'installing',
});

const partialMissingWithHaHostHealthy = (): Record<CapabilityId, CapabilityInstallStatus> => ({
  ...allMissing(),
  'high-availability': 'healthy',
  'host-network': 'healthy',
});

const nmstateManualDisabledOperators = {
  'host-network': { [NMSTATE_OPERATOR_NAME]: true },
} as const;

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
    alternativeOperatorsById: {
      'high-availability': {
        [FENCE_AGENTS_OPERATOR_NAME]: true,
        [NODE_HEALTH_OPERATOR_NAME]: true,
      },
    },
    autopilotById: allAutopilotOn(),
    description: t(
      'NHC and FAR use an alternative solution; Node Maintenance is not installed. Choose Stop using alternative solution in the operator kebab to undo.',
    ),
    id: 'ha-alternative-demo',
    isGlobalAutopilotEnabled: true,
    label: t('HA: using alternatives'),
    loaded: true,
    statusByCapability: {
      ...allHealthy(),
      'high-availability': 'missing',
    },
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'Disconnected cluster with missing operators. Complete the mirrored catalog checklist to enable install.',
    ),
    id: 'disconnected-incomplete-catalog',
    isGlobalAutopilotEnabled: true,
    label: t('Disconnected: incomplete catalog'),
    loaded: true,
    requiresDisconnectedPreflight: true,
    statusByCapability: mostlyHealthyPartialMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'Uses real operator install state. Autopilot on by default; table shows managed capabilities and opt-out actions.',
    ),
    id: 'live',
    isGlobalAutopilotEnabled: true,
    label: t('Live cluster data'),
    loaded: true,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'Nothing installed yet — autopilot is on and will install capabilities when prerequisites are met.',
    ),
    id: 'all-missing-autopilot-off',
    isGlobalAutopilotEnabled: true,
    label: t('Nothing is installed'),
    loaded: true,
    statusByCapability: allMissing(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'All bundle operators installed. Expand Load balancing and open Kube Descheduler to configure the deviation threshold.',
    ),
    id: 'all-healthy-needs-operator-config',
    isGlobalAutopilotEnabled: true,
    label: t('All installed, needs config'),
    loaded: true,
    operatorAdditionalConfigPending: [DESCHEDULER_OPERATOR_NAME],
    statusByCapability: allHealthy(),
  },
  {
    autopilotById: allAutopilotOff(),
    description: t(
      'All capabilities active but opted out via annotation — Management column shows Opted out; use Allow autopilot to re-enable.',
    ),
    id: 'all-healthy-autopilot-off',
    isGlobalAutopilotEnabled: true,
    label: t('All active, all opted out'),
    loaded: true,
    statusByCapability: allHealthy(),
  },
  {
    autopilotById: {
      'backup-restore': false,
      'high-availability': true,
      'host-network': true,
      'load-balancing': true,
      'local-storage': true,
      'multicluster-engine': true,
      'node-feature-discovery': false,
      numa: true,
      'sandboxed-containers': false,
      'virtualization-dashboards': true,
      'vm-migration': true,
    },
    description: t(
      'Most bundle capabilities active; some missing and some opted out — autopilot remains on for the cluster.',
    ),
    id: 'partial-autopilot-off',
    isGlobalAutopilotEnabled: true,
    label: t('Partially installed, some opted out'),
    loaded: true,
    statusByCapability: mostlyHealthyPartialMissing(),
  },
  {
    autopilotById: {
      'backup-restore': false,
      'high-availability': true,
      'host-network': true,
      'load-balancing': true,
      'local-storage': true,
      'multicluster-engine': true,
      'node-feature-discovery': false,
      numa: true,
      'sandboxed-containers': false,
      'virtualization-dashboards': true,
      'vm-migration': true,
    },
    canManageAutopilot: false,
    description: t(
      'Autopilot on; insufficient permissions — opt-out actions disabled on active capabilities.',
    ),
    id: 'no-permissions-autopilot-off',
    isGlobalAutopilotEnabled: true,
    label: t('No permissions (some opted out)'),
    loaded: true,
    statusByCapability: mostlyHealthyPartialMissing(),
  },
  {
    autopilotById: allAutopilotOff(),
    description: t(
      'Cluster autopilot off — use per-feature switches to enable autopilot for individual capabilities.',
    ),
    id: 'global-autopilot-off',
    isGlobalAutopilotEnabled: false,
    label: t('Global autopilot off'),
    loaded: true,
    statusByCapability: allHealthy(),
  },
  {
    autopilotById: allAutopilotOn(),
    defaultBundleInstallMode: 'advanced',
    description: t(
      'All features installed with Custom selection open. Every feature and operator shows Recommended configuration with no warnings.',
    ),
    id: 'custom-all-recommended',
    includeConditionalAssetsWhenHealthy: true,
    isGlobalAutopilotEnabled: true,
    label: t('Custom: all recommended'),
    loaded: true,
    prealignedManagedAssetsById: { ...DRIFT_DEMO_PREALIGNED_MANAGED_ASSETS_BY_ID },
    statusByCapability: allHealthy(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'All capabilities active, autopilot on — overview panel and table; use Opt out per row to simulate annotation opt-out.',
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
    statusByCapability: mostlyHealthyPartialMissing(),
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
    isGlobalAutopilotEnabled: true,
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
      'virtualization-dashboards': 'degraded',
    },
  },
  {
    autopilotById: {
      'backup-restore': false,
      'high-availability': false,
      'host-network': true,
      'load-balancing': false,
      'local-storage': false,
      'multicluster-engine': false,
      'node-feature-discovery': false,
      numa: false,
      'sandboxed-containers': false,
      'virtualization-dashboards': true,
      'vm-migration': false,
    },
    description: t(
      'Degraded operators with some capabilities opted out — autopilot on; issues panel links to failing resources.',
    ),
    id: 'degraded-autopilot-off',
    isGlobalAutopilotEnabled: true,
    label: t('Needs attention, some opted out'),
    loaded: true,
    statusByCapability: {
      ...allMissing(),
      'high-availability': 'degraded',
      'host-network': 'healthy',
      'virtualization-dashboards': 'degraded',
    },
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'High availability and Host network management are installing. Status shows Installing; configuration is being applied as recommended settings.',
    ),
    id: 'partial-ha-host-installing',
    isGlobalAutopilotEnabled: true,
    label: t('Partial: HA & host network installing'),
    loaded: true,
    statusByCapability: partialMissingWithHaHostInstalling(),
  },
  {
    autopilotById: allAutopilotOn(),
    defaultBundleInstallMode: 'advanced',
    description: t(
      'High availability uses recommended configuration. NMState uses manual configuration with a new recommendation to review, ignore, or re-apply.',
    ),
    id: 'ha-nmstate-manual-new-rec',
    isGlobalAutopilotEnabled: true,
    label: t('HA recommended, NMState manual (new rec)'),
    loaded: true,
    seedDisabledOperatorsById: { ...nmstateManualDisabledOperators },
    statusByCapability: partialMissingWithHaHostHealthy(),
  },
  {
    autopilotById: allAutopilotOn(),
    defaultBundleInstallMode: 'advanced',
    description: t(
      'High availability uses recommended configuration. NMState uses manual configuration and the latest recommendation was ignored.',
    ),
    id: 'ha-nmstate-manual-ignored',
    isGlobalAutopilotEnabled: true,
    label: t('HA recommended, NMState ignored rec'),
    loaded: true,
    seedDisabledOperatorsById: { ...nmstateManualDisabledOperators },
    seedIgnoredOperatorRecommendations: { 'host-network': [NMSTATE_OPERATOR_NAME] },
    statusByCapability: partialMissingWithHaHostHealthy(),
  },
  {
    autopilotById: allAutopilotOn(),
    defaultBundleInstallMode: 'advanced',
    description: t(
      'High availability and NMState both use recommended configuration after the user re-applied recommended settings for NMState.',
    ),
    id: 'ha-nmstate-reapplied',
    isGlobalAutopilotEnabled: true,
    label: t('HA & NMState re-applied recommended'),
    loaded: true,
    statusByCapability: partialMissingWithHaHostHealthy(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'High availability and Host network management are installed. Status shows Succeeded and configuration shows Recommended for both features and their operators.',
    ),
    id: 'partial-ha-host-installed',
    isGlobalAutopilotEnabled: true,
    label: t('Partial: HA & host network installed'),
    loaded: true,
    statusByCapability: partialMissingWithHaHostHealthy(),
  },
  {
    autopilotById: allAutopilotOn(),
    description: t(
      'Bundle install in progress — installing capabilities show unavailable actions; active rows managed by autopilot.',
    ),
    id: 'installing',
    isGlobalAutopilotEnabled: true,
    label: t('Installing in progress'),
    loaded: true,
    statusByCapability: {
      ...allMissing(),
      'host-network': 'healthy',
      'virtualization-dashboards': 'installing',
      'vm-migration': 'installing',
    },
  },
];

export const DEFAULT_DEMO_SCENARIO_ID: DemoScenarioId = 'ha-alternative-demo';

export const getDemoScenarioById = (scenarios: DemoScenario[], id: DemoScenarioId): DemoScenario =>
  scenarios.find((scenario) => scenario.id === id) ?? scenarios[0];
