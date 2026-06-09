import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { getOperatorCatalogLabel } from './getOperatorCatalogLabel';

export const getOperatorHelpDescription = (
  operatorName: VirtualizationFeatureOperators,
  t: TFunction,
): string => {
  const descriptions: Partial<Record<VirtualizationFeatureOperators, string>> = {
    'cluster-kube-descheduler-operator': t(
      'Load Aware Descheduler balances VM distribution across the cluster Nodes based on CPU utilization and Node CPU pressure.',
    ),
    'cluster-logging': t(
      'Collects, stores, and forwards cluster and application logs for troubleshooting and compliance.',
    ),
    'cluster-observability-operator': t(
      'Delivers real-time, in-depth metrics and a fully functional Cluster Health Dashboard.',
    ),
    'fence-agents-remediation': t(
      'The Fence Agents Remediation Operator uses well-known agents to fence and remediate unhealthy nodes.',
    ),
    'kubernetes-nmstate-operator': t(
      'OpenShift Container Platform uses nmstate to report on and configure the state of the node network.',
    ),
    'local-storage-operator': t(
      'Provisions persistent volumes from local disks on cluster nodes for workloads that need local storage.',
    ),
    'loki-operator': t(
      'Provides a scalable log aggregation backend for cluster and virtualization monitoring.',
    ),
    'metallb-operator': t(
      'Exposes services on bare-metal clusters with load balancer IP addresses.',
    ),
    'mtv-operator': t(
      'Migrates virtual machines from VMware, Red Hat Virtualization, or OpenStack into OpenShift Virtualization.',
    ),
    'multicluster-engine': t(
      'Creates, imports, and manages OpenShift clusters from a central hub cluster.',
    ),
    'netobserv-operator': t('Network flows collector and monitoring solution.'),
    'node-feature-discovery': t(
      'Detects hardware capabilities on nodes so schedulers can place workloads on suitable hosts.',
    ),
    'node-healthcheck-operator': t(
      'Detect failed Nodes and trigger remediation with a remediation operator.',
    ),
    'node-maintenance-operator': t(
      'Safely drains workloads from a node before planned maintenance or reboot.',
    ),
    'numaresources-operator': t(
      'Configures NUMA-aware scheduling to improve performance for virtualization workloads.',
    ),
    'oadp-operator': t('Enables backup and restore of cluster resources and persistent volumes.'),
    'openshift-sandboxed-containers-operator': t(
      'Runs selected workloads in lightweight virtual machines using Kata Containers.',
    ),
  };

  return (
    descriptions[operatorName] ??
    t('Install and run the {{operator}} Operator to enable this part of the feature.', {
      operator: getOperatorCatalogLabel(operatorName, t),
    })
  );
};
