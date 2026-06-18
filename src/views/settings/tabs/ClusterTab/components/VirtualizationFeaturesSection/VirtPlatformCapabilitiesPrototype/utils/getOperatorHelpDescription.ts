import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { getOperatorCatalogLabel } from './getOperatorCatalogLabel';

export const getOperatorHelpDescription = (
  operatorName: VirtualizationFeatureOperators,
  t: TFunction,
): string => {
  const descriptions: Partial<Record<VirtualizationFeatureOperators, string>> = {
    'cluster-kube-descheduler-operator': t(
      'Balance workload distribution automatically based on CPU utilization and node CPU pressure.',
    ),
    'cluster-logging': t(
      'Collect, store, and forward cluster and application logs to simplify troubleshooting and compliance.',
    ),
    'cluster-observability-operator': t(
      'Track real-time, in-depth metrics using dedicated performance dashboards.',
    ),
    'fence-agents-remediation': t(
      'The Fence Agents Remediation Operator uses well-known agents to fence and remediate unhealthy nodes.',
    ),
    'kubernetes-nmstate-operator': t(
      'Manage the underlying host network configuration for all nodes in your cluster using standard Kubernetes APIs.',
    ),
    'local-storage-operator': t(
      'Provision persistent volumes from local disks on your cluster nodes.',
    ),
    'loki-operator': t(
      'Store and manage cluster and virtualization logs using a horizontally scalable, highly available, multi-tenant log aggregation backend.',
    ),
    'metallb-operator': t(
      'Expose services on bare-metal clusters with load balancer IP addresses.',
    ),
    'mtv-operator': t(
      'Migrate VMs from VMware, Red Hat Virtualization, or OpenStack into OpenShift Virtualization.',
    ),
    'multicluster-engine': t(
      'Create, import, and manage OpenShift clusters from a central hub cluster.',
    ),
    'netobserv-operator': t('Monitor network flows and communication paths across a cluster.'),
    'node-feature-discovery': t(
      'Identify and label specific hardware capabilities across your nodes to ensure workloads are scheduled on the right hosts.',
    ),
    'node-healthcheck-operator': t(
      'Detect failed nodes automatically and trigger remediation with a remediation operator.',
    ),
    'node-maintenance-operator': t(
      'Safely drains workloads from a node before planned maintenance or reboot.',
    ),
    'numaresources-operator': t(
      'Configure NUMA-aware scheduling to improve performance for virtualization workloads.',
    ),
    'oadp-operator': t(
      'Protect cluster resources and persistent data volumes with backup and restore capabilities.',
    ),
    'openshift-sandboxed-containers-operator': t(
      'Run selected workloads in lightweight VMs using Kata Containers for enhanced security.',
    ),
  };

  return (
    descriptions[operatorName] ??
    t('Install and run the {{operator}} Operator to enable this part of the feature.', {
      operator: getOperatorCatalogLabel(operatorName, t),
    })
  );
};
