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

import { AutopilotAssetDefinition } from './autopilotAssetTypes';
import { CapabilityId } from './capabilityIds';

/** Demo asset catalog aligned with virt-platform-autopilot render output (CNV-85794 prototype). */
export const CAPABILITY_ASSET_CATALOG: Record<CapabilityId, AutopilotAssetDefinition[]> = {
  'backup-restore': [
    {
      asset: 'oadp-operator',
      component: 'OADP',
      operatorName: OADP_OPERATOR_NAME,
      path: 'active/oadp/subscription.yaml.tpl',
    },
  ],
  'high-availability': [
    {
      asset: 'node-health-check',
      component: 'NodeHealthCheck',
      operatorName: NODE_HEALTH_OPERATOR_NAME,
      path: 'active/nhc/default.yaml.tpl',
    },
    {
      asset: 'fence-agents-remediation',
      component: 'FenceAgentsRemediation',
      operatorName: FENCE_AGENTS_OPERATOR_NAME,
      path: 'active/far/template.yaml.tpl',
    },
    {
      asset: 'node-maintenance-operator',
      component: 'NodeMaintenance',
      operatorName: NODE_MAINTENANCE_OPERATOR_NAME,
      path: 'active/maintenance/operator.yaml.tpl',
    },
  ],
  'host-network': [
    {
      asset: 'nmstate-operator',
      component: 'NMState',
      operatorName: NMSTATE_OPERATOR_NAME,
      path: 'active/nmstate/operator.yaml.tpl',
    },
  ],
  'load-balancing': [
    {
      asset: 'descheduler-loadaware',
      component: 'KubeDescheduler',
      operatorName: DESCHEDULER_OPERATOR_NAME,
      path: 'active/descheduler/recommended.yaml.tpl',
    },
    {
      asset: 'metallb-operator',
      component: 'MetalLB',
      operatorName: METALLB_OPERATOR_NAME,
      path: 'active/metallb/operator.yaml.tpl',
    },
  ],
  'local-storage': [
    {
      asset: 'local-storage-operator',
      component: 'LocalStorage',
      operatorName: LOCAL_STORAGE_OPERATOR_NAME,
      path: 'active/local-storage/operator.yaml.tpl',
    },
  ],
  'multicluster-engine': [
    {
      asset: 'multicluster-engine',
      component: 'MultiClusterEngine',
      operatorName: MULTICLUSTER_ENGINE_OPERATOR_NAME,
      path: 'active/mce/subscription.yaml.tpl',
    },
  ],
  'node-feature-discovery': [
    {
      asset: 'node-feature-discovery',
      component: 'NodeFeatureDiscovery',
      operatorName: NODE_FEATURE_DISCOVERY_OPERATOR_NAME,
      path: 'active/nfd/operator.yaml.tpl',
    },
  ],
  numa: [
    {
      asset: 'numa-topology',
      component: 'MachineConfig',
      operatorName: NUMARESOURCES_OPERATOR_NAME,
      path: 'active/machine-config/numa-topology.yaml.tpl',
    },
    {
      asset: 'numaresources-operator',
      component: 'NUMAResources',
      operatorName: NUMARESOURCES_OPERATOR_NAME,
      path: 'active/numa/operator.yaml.tpl',
    },
  ],
  'sandboxed-containers': [
    {
      asset: 'sandboxed-containers-operator',
      component: 'SandboxedContainers',
      operatorName: SANDBOXED_CONTAINERS_OPERATOR_NAME,
      path: 'active/sandboxed/operator.yaml.tpl',
    },
  ],
  'virtualization-dashboards': [
    {
      asset: 'cluster-observability-operator',
      component: 'UIPlugin',
      operatorName: CLUSTER_OBSERVABILITY_OPERATOR_NAME,
      path: 'active/observability/coo.yaml.tpl',
    },
    {
      asset: 'loki-operator',
      component: 'Loki',
      operatorName: LOKI_OPERATOR_NAME,
      path: 'active/loki/subscription.yaml.tpl',
    },
    {
      asset: 'cluster-logging-operator',
      component: 'ClusterLogging',
      operatorName: CLUSTER_LOGGING_OPERATOR_NAME,
      path: 'active/logging/operator.yaml.tpl',
    },
    {
      asset: 'netobserv-operator',
      component: 'NetObserv',
      operatorName: NETOBSERV_OPERATOR_NAME,
      path: 'active/netobserv/operator.yaml.tpl',
    },
  ],
  'vm-migration': [
    {
      asset: 'mtv-operator',
      component: 'ForkliftController',
      operatorName: MTV_OPERATOR_NAME,
      path: 'active/mtv/operator.yaml.tpl',
    },
  ],
};
