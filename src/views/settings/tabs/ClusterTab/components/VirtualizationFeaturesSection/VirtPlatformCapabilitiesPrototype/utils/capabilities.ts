import { TFunction } from 'i18next';

import {
  CLUSTER_OBSERVABILITY_OPERATOR_NAME,
  DESCHEDULER_OPERATOR_NAME,
  FENCE_AGENTS_OPERATOR_NAME,
  NETOBSERV_OPERATOR_NAME,
  NMSTATE_OPERATOR_NAME,
  NODE_HEALTH_OPERATOR_NAME,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { CapabilityId, PlatformCapabilityDefinition } from './types';

const capabilityIds: CapabilityId[] = [
  'observability',
  'network-observability',
  'host-network',
  'high-availability',
  'load-balancing',
];

const operatorsById: Record<CapabilityId, PlatformCapabilityDefinition['operators']> = {
  'high-availability': [NODE_HEALTH_OPERATOR_NAME, FENCE_AGENTS_OPERATOR_NAME],
  'host-network': [NMSTATE_OPERATOR_NAME],
  'load-balancing': [DESCHEDULER_OPERATOR_NAME],
  'network-observability': [NETOBSERV_OPERATOR_NAME],
  observability: [CLUSTER_OBSERVABILITY_OPERATOR_NAME],
};

export const getPlatformCapabilityDefinitions = (t: TFunction): PlatformCapabilityDefinition[] =>
  capabilityIds.map((id) => {
    const copy = {
      'high-availability': {
        description: t(
          'Keeps workloads available when nodes or infrastructure fail. Autopilot manages required operators.',
        ),
        helpBody: t(
          "The feature's availability is dependent on two required operators to be installed and enabled.",
        ),
        title: t('High availability'),
      },
      'host-network': {
        description: t('Consistent host networking configuration across cluster nodes (NMState).'),
        helpBody: t(
          'OpenShift Container Platform uses nmstate to report on and configure the state of the node network.',
        ),
        title: t('Host network management'),
      },
      'load-balancing': {
        advancedSettingsLabel: t('Load balancing settings'),
        description: t('Optimizes VM placement across nodes using the descheduler.'),
        helpBody: t(
          'The Descheduler evicts pods based on policies so they can be rescheduled onto more suitable nodes.',
        ),
        title: t('Load balancing'),
      },
      'network-observability': {
        description: t('Network flows and traffic monitoring for virtualized workloads.'),
        helpBody: t('Network flows collector and monitoring solution.'),
        title: t('Network observability'),
      },
      observability: {
        description: t(
          'Metrics and health visibility for your virtualization platform (Cluster Observability).',
        ),
        helpBody: t(
          'Delivers real-time, in-depth metrics and a fully functional Cluster Health Dashboard.',
        ),
        title: t('Platform observability'),
      },
    }[id];

    return {
      ...copy,
      id,
      operators: operatorsById[id],
    };
  });
