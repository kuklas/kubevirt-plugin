import { InstallPlanApproval } from '@overview/utils/types';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { OperatorLifecycleStatus } from './getOperatorLifecycleDisplay';

export type OperatorLifecycleDemoEntry = {
  lifecycleStatus: OperatorLifecycleStatus;
  updatePlan: InstallPlanApproval;
  version: string;
};

export const OPERATOR_LIFECYCLE_DEMO_BY_OPERATOR: Record<
  VirtualizationFeatureOperators,
  OperatorLifecycleDemoEntry
> = {
  'cluster-kube-descheduler-operator': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Automatic,
    version: '1.5.0',
  },
  'cluster-logging': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Automatic,
    version: '6.0.0',
  },
  'cluster-observability-operator': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Automatic,
    version: '1.1.0',
  },
  'fence-agents-remediation': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Manual,
    version: '5.7.2',
  },
  'kubernetes-nmstate-operator': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Automatic,
    version: '4.16.0',
  },
  'kubevirt-hyperconverged': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Automatic,
    version: '4.18.0',
  },
  'local-storage-operator': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Manual,
    version: '4.17.0',
  },
  'loki-operator': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Manual,
    version: '5.6.0',
  },
  'metallb-operator': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Manual,
    version: '4.18.0',
  },
  'mtv-operator': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Automatic,
    version: '2.9.0',
  },
  'multicluster-engine': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Automatic,
    version: '2.7.0',
  },
  'netobserv-operator': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Manual,
    version: '1.8.0',
  },
  'node-feature-discovery': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Manual,
    version: '4.15.0',
  },
  'node-healthcheck-operator': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Manual,
    version: '3.0.0',
  },
  'node-maintenance-operator': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Automatic,
    version: '5.0.1',
  },
  'numaresources-operator': {
    lifecycleStatus: 'update-available',
    updatePlan: InstallPlanApproval.Automatic,
    version: '4.14.0',
  },
  'oadp-operator': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Manual,
    version: '1.4.0',
  },
  'openshift-sandboxed-containers-operator': {
    lifecycleStatus: 'up-to-date',
    updatePlan: InstallPlanApproval.Manual,
    version: '1.9.0',
  },
};
