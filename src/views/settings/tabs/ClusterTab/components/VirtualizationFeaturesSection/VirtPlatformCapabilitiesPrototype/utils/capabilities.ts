import { TFunction } from 'i18next';

import {
  CLUSTER_LOGGING_OPERATOR_NAME,
  CLUSTER_OBSERVABILITY_OPERATOR_NAME,
  DESCHEDULER_OPERATOR_NAME,
  FENCE_AGENTS_OPERATOR_NAME,
  LOCAL_STORAGE_OPERATOR_NAME,
  LOKI_OPERATOR_NAME,
  METALLB_OPERATOR_NAME,
  MTV_OPERATOR_NAME,
  MULTICLUSTER_ENGINE_OPERATOR_NAME,
  NETOBSERV_OPERATOR_NAME,
  NMSTATE_OPERATOR_NAME,
  NODE_FEATURE_DISCOVERY_OPERATOR_NAME,
  NODE_HEALTH_OPERATOR_NAME,
  NODE_MAINTENANCE_OPERATOR_NAME,
  NUMARESOURCES_OPERATOR_NAME,
  OADP_OPERATOR_NAME,
  SANDBOXED_CONTAINERS_OPERATOR_NAME,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { CapabilityId, PLATFORM_CAPABILITY_IDS } from './capabilityIds';
import { PlatformCapabilityDefinition } from './types';

const operatorsById: Record<CapabilityId, PlatformCapabilityDefinition['operators']> = {
  'backup-restore': [OADP_OPERATOR_NAME],
  'high-availability': [
    NODE_HEALTH_OPERATOR_NAME,
    FENCE_AGENTS_OPERATOR_NAME,
    NODE_MAINTENANCE_OPERATOR_NAME,
  ],
  'host-network': [NMSTATE_OPERATOR_NAME],
  'load-balancing': [DESCHEDULER_OPERATOR_NAME, METALLB_OPERATOR_NAME],
  'local-storage': [LOCAL_STORAGE_OPERATOR_NAME],
  'multicluster-engine': [MULTICLUSTER_ENGINE_OPERATOR_NAME],
  'node-feature-discovery': [NODE_FEATURE_DISCOVERY_OPERATOR_NAME],
  numa: [NUMARESOURCES_OPERATOR_NAME],
  'sandboxed-containers': [SANDBOXED_CONTAINERS_OPERATOR_NAME],
  'virtualization-dashboards': [
    CLUSTER_OBSERVABILITY_OPERATOR_NAME,
    LOKI_OPERATOR_NAME,
    CLUSTER_LOGGING_OPERATOR_NAME,
    NETOBSERV_OPERATOR_NAME,
  ],
  'vm-migration': [MTV_OPERATOR_NAME],
};

const capabilityCopy = (
  t: TFunction,
): Record<
  CapabilityId,
  Pick<PlatformCapabilityDefinition, 'advancedSettingsLabel' | 'description' | 'helpBody' | 'title'>
> => ({
  'backup-restore': {
    description: t(
      'Backup and restore cluster resources and persistent volumes. Safeguard critical cluster resources and persistent volumes against accidental loss or system failures.',
    ),
    helpBody: t(
      'The OpenShift API for Data Protection (OADP) Operator enables backup and recovery. Install separately if needed.',
    ),
    title: t('Backup and recovery'),
  },
  'high-availability': {
    description: t(
      'Keeps workloads available when nodes fail using health checks, fencing, and maintenance mode.',
    ),
    helpBody: t(
      'Includes Node Health Check, Fence Agents Remediation, and Node Maintenance Operators from the virtualization bundle.',
    ),
    title: t('High availability'),
  },
  'host-network': {
    description: t(
      'Configure and maintain consistent host networking configuration across cluster nodes using NMState.',
    ),
    helpBody: t(
      'OpenShift Container Platform uses nmstate to report on and configure the state of the node network.',
    ),
    title: t('Host network management'),
  },
  'load-balancing': {
    advancedSettingsLabel: t('Load balancing settings'),
    description: t(
      'Optimize VM placement and provide load balancer services for bare-metal clusters.',
    ),
    helpBody: t(
      'Includes Kube Descheduler and MetalLB Operators installed with the Assisted Installer virtualization bundle.',
    ),
    title: t('Load balancing'),
  },
  'local-storage': {
    description: t(
      'Provision persistent storage using local volumes directly on your cluster nodes.',
    ),
    helpBody: t(
      'The Local Storage Operator allows provisioning persistent volumes from local disks. Often activated with OpenShift Virtualization.',
    ),
    title: t('Storage on local disks'),
  },
  'multicluster-engine': {
    description: t(
      'Create, import, and manage multiple OpenShift clusters from a single, centralized hub cluster.',
    ),
    helpBody: t(
      'Multicluster engine is included when you select the Virtualization bundle in the Assisted Installer on console.redhat.com.',
    ),
    title: t('Manage clusters from a hub'),
  },
  'node-feature-discovery': {
    description: t(
      'Leverage specific node hardware features for smarter workload scheduling. (Developer Preview in Assisted Installer).',
    ),
    helpBody: t(
      'Node Feature Discovery Operator labels nodes with hardware capabilities. Bundled with virtualization on console.redhat.com.',
    ),
    title: t('Hardware-aware scheduling'),
  },
  numa: {
    description: t(
      'Deploy high-performance workloads with optimal efficiency using NUMA-aware scheduling.',
    ),
    helpBody: t(
      'The NUMA Resources Operator configures topology-aware scheduling for virtualization workloads.',
    ),
    title: t('NUMA-aware scheduling'),
  },
  'sandboxed-containers': {
    description: t('Run workloads in lightweight VMs using Kata Containers for enhanced security.'),
    helpBody: t(
      'OpenShift sandboxed containers Operator is selected with the Virtualization bundle in the Assisted Installer.',
    ),
    title: t('Isolated workloads (Kata)'),
  },
  'virtualization-dashboards': {
    description: t(
      'Monitor workload health and performance using metrics, logging, network flows, and virtualization dashboards.',
    ),
    helpBody: t(
      'Groups Cluster Observability, Loki, OpenShift Logging, and Network Observability Operators as one virtualization dashboards feature.',
    ),
    title: t('Virtualization dashboards'),
  },
  'vm-migration': {
    description: t('Migrate VMs from VMware, Red Hat Virtualization, or OpenStack.'),
    helpBody: t(
      'The Migration Toolkit for Virtualization Operator is included in the virtualization bundle on console.redhat.com.',
    ),
    title: t('Migrate VMs'),
  },
});

export const getPlatformCapabilityDefinitions = (t: TFunction): PlatformCapabilityDefinition[] => {
  const copy = capabilityCopy(t);

  return PLATFORM_CAPABILITY_IDS.map((id) => ({
    ...copy[id],
    id,
    operators: operatorsById[id],
  }));
};
