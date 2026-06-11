import { TFunction } from 'i18next';

import { ClusterServiceVersionPhase } from '@overview/utils/types';
import { INSTALL_SUCCEEDED_STATUS } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/constants';
import { VirtFeatureOperatorItem } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { OperatorLifecycleDisplay, OperatorLifecycleStatus } from './getOperatorLifecycleDisplay';

export type OperatorCatalogCardPhaseDisplay = {
  phaseText: string;
  subtitle: null | string;
  variant: 'danger' | 'info' | 'success';
};

const getLifecycleSubtitle = (
  lifecycleStatus: OperatorLifecycleStatus,
  t: TFunction,
): null | string => {
  if (lifecycleStatus === 'up-to-date') {
    return t('Up to date');
  }

  if (lifecycleStatus === 'update-available') {
    return t('Update available');
  }

  return null;
};

const getRowPhaseDisplay = (
  operatorRow: CapabilityOperatorRow,
  t: TFunction,
): Pick<OperatorCatalogCardPhaseDisplay, 'phaseText' | 'variant'> => {
  if (operatorRow.status === 'healthy') {
    return { phaseText: t('Succeeded'), variant: 'success' };
  }

  if (operatorRow.status === 'degraded') {
    return { phaseText: t('Failed'), variant: 'danger' };
  }

  return { phaseText: t('Installing'), variant: 'info' };
};

export const shouldShowOperatorCatalogCardPhaseDisplay = (
  operatorRow: CapabilityOperatorRow,
): boolean =>
  !operatorRow.usingAlternativeSolution &&
  (operatorRow.status === 'healthy' ||
    operatorRow.status === 'degraded' ||
    operatorRow.status === 'installing');

export const getOperatorCatalogCardPhaseDisplay = ({
  isLiveScenario,
  lifecycleDisplay,
  operatorItem,
  operatorRow,
  t,
}: {
  isLiveScenario: boolean;
  lifecycleDisplay: OperatorLifecycleDisplay;
  operatorItem?: VirtFeatureOperatorItem;
  operatorRow: CapabilityOperatorRow;
  t: TFunction;
}): OperatorCatalogCardPhaseDisplay => {
  if (operatorRow.status === 'installing') {
    return { phaseText: t('Installing'), subtitle: null, variant: 'info' };
  }

  if (!isLiveScenario) {
    const rowPhaseDisplay = getRowPhaseDisplay(operatorRow, t);

    return {
      ...rowPhaseDisplay,
      subtitle:
        operatorRow.status === 'healthy'
          ? getLifecycleSubtitle(lifecycleDisplay.lifecycleStatus, t)
          : null,
    };
  }

  const csvPhase = operatorItem?.obj?.status?.phase;

  if (csvPhase === ClusterServiceVersionPhase.CSVPhaseFailed) {
    return { phaseText: t('Failed'), subtitle: null, variant: 'danger' };
  }

  if (
    csvPhase === ClusterServiceVersionPhase.CSVPhaseSucceeded ||
    csvPhase === INSTALL_SUCCEEDED_STATUS
  ) {
    return {
      phaseText: t('Succeeded'),
      subtitle: getLifecycleSubtitle(lifecycleDisplay.lifecycleStatus, t),
      variant: 'success',
    };
  }

  if (csvPhase) {
    return { phaseText: csvPhase, subtitle: null, variant: 'info' };
  }

  const rowPhaseDisplay = getRowPhaseDisplay(operatorRow, t);

  return {
    ...rowPhaseDisplay,
    subtitle:
      operatorRow.status === 'healthy'
        ? getLifecycleSubtitle(lifecycleDisplay.lifecycleStatus, t)
        : null,
  };
};
