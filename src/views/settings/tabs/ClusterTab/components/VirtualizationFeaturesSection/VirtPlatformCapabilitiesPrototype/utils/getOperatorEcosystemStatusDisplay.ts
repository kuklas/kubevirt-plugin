import { TFunction } from 'i18next';

import { VirtFeatureOperatorItem } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import {
  getOperatorCatalogCardPhaseDisplay,
  shouldShowOperatorCatalogCardPhaseDisplay,
} from './getOperatorCatalogCardPhaseDisplay';
import { OperatorLifecycleDisplay } from './getOperatorLifecycleDisplay';

export type EcosystemStatusVariant = 'danger' | 'info' | 'muted' | 'success' | 'warning';

export type EcosystemStatusDisplay = {
  helpText?: string;
  label: string;
  variant: EcosystemStatusVariant;
};

const mapPhaseVariant = (
  variant: 'danger' | 'info' | 'success',
): Exclude<EcosystemStatusVariant, 'muted' | 'warning'> => variant;

export const getOperatorEcosystemStatusDisplay = ({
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
}): EcosystemStatusDisplay => {
  if (operatorRow.usingAlternativeSolution) {
    return {
      helpText: t('This operator requirement is satisfied by an alternative solution.'),
      label: t('Alternative solution'),
      variant: 'muted',
    };
  }

  if (operatorRow.status === 'missing') {
    return {
      helpText: t('Install this operator before the feature is ready.'),
      label: t('Not installed'),
      variant: 'warning',
    };
  }

  if (!shouldShowOperatorCatalogCardPhaseDisplay(operatorRow)) {
    return {
      label: t('Not installed'),
      variant: 'warning',
    };
  }

  const phaseDisplay = getOperatorCatalogCardPhaseDisplay({
    isLiveScenario,
    lifecycleDisplay,
    operatorItem,
    operatorRow,
    t,
  });

  return {
    helpText: phaseDisplay.subtitle ?? undefined,
    label: phaseDisplay.phaseText,
    variant: mapPhaseVariant(phaseDisplay.variant),
  };
};
