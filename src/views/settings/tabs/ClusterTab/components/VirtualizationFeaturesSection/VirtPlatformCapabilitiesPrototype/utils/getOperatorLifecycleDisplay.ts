import { TFunction } from 'i18next';

import { InstallPlanApproval } from '@overview/utils/types';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { VirtFeatureOperatorItem } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';
import { isUpdateAvailable } from '@virtualmachines/list/components/OverviewTab/widgets/OpenShiftVirtualizationWidget/utils';

import { OPERATOR_LIFECYCLE_DEMO_BY_OPERATOR } from './operatorLifecycleDemoData';
import { CapabilityInstallStatus } from './types';

export type OperatorLifecycleStatus = 'none' | 'up-to-date' | 'update-available';

export type OperatorLifecycleDisplay = {
  lifecycleStatus: OperatorLifecycleStatus;
  updatePlan: InstallPlanApproval | null;
  version: null | string;
};

type GetOperatorLifecycleDisplayParams = {
  isLiveScenario: boolean;
  operatorInstallStatus: CapabilityInstallStatus;
  operatorItem?: VirtFeatureOperatorItem;
  operatorName: VirtualizationFeatureOperators;
};

const EMPTY_LIFECYCLE_DISPLAY: OperatorLifecycleDisplay = {
  lifecycleStatus: 'none',
  updatePlan: null,
  version: null,
};

const getDemoLifecycleStatus = (
  operatorInstallStatus: CapabilityInstallStatus,
  lifecycleStatus: OperatorLifecycleStatus,
): OperatorLifecycleStatus => {
  if (operatorInstallStatus === 'missing' || operatorInstallStatus === 'installing') {
    return 'none';
  }

  return lifecycleStatus;
};

const getLiveLifecycleStatus = (
  operatorInstallStatus: CapabilityInstallStatus,
  operatorItem?: VirtFeatureOperatorItem,
): OperatorLifecycleStatus => {
  if (operatorInstallStatus === 'missing') {
    return 'none';
  }

  const subscription = operatorItem?.subscription;

  if (subscription && isUpdateAvailable(subscription)) {
    return 'update-available';
  }

  if (operatorInstallStatus === 'healthy' || operatorInstallStatus === 'degraded') {
    return 'up-to-date';
  }

  return 'none';
};

const getDemoLifecycleDisplay = (
  operatorName: VirtualizationFeatureOperators,
  operatorInstallStatus: CapabilityInstallStatus,
): OperatorLifecycleDisplay => {
  if (operatorInstallStatus === 'missing') {
    return EMPTY_LIFECYCLE_DISPLAY;
  }

  const demoLifecycle = OPERATOR_LIFECYCLE_DEMO_BY_OPERATOR[operatorName];

  return {
    lifecycleStatus: getDemoLifecycleStatus(operatorInstallStatus, demoLifecycle.lifecycleStatus),
    updatePlan: demoLifecycle.updatePlan,
    version: demoLifecycle.version,
  };
};

const getLiveLifecycleDisplay = (
  operatorInstallStatus: CapabilityInstallStatus,
  operatorItem?: VirtFeatureOperatorItem,
): OperatorLifecycleDisplay => {
  const subscription = operatorItem?.subscription;

  return {
    lifecycleStatus: getLiveLifecycleStatus(operatorInstallStatus, operatorItem),
    updatePlan: subscription?.spec?.installPlanApproval ?? null,
    version: operatorItem?.version ?? null,
  };
};

export const getOperatorLifecycleDisplay = ({
  isLiveScenario,
  operatorInstallStatus,
  operatorItem,
  operatorName,
}: GetOperatorLifecycleDisplayParams): OperatorLifecycleDisplay =>
  isLiveScenario
    ? getLiveLifecycleDisplay(operatorInstallStatus, operatorItem)
    : getDemoLifecycleDisplay(operatorName, operatorInstallStatus);

export const getOperatorUpdatePlanLabel = (
  updatePlan: InstallPlanApproval | null,
  t: TFunction,
): null | string => {
  if (!updatePlan) {
    return null;
  }

  return updatePlan === InstallPlanApproval.Automatic ? t('Automatic') : t('Manual');
};
