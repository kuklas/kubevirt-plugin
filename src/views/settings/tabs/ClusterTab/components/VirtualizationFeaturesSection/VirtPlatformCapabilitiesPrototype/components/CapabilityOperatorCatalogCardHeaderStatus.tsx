import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  GreenCheckCircleIcon,
  RedExclamationCircleIcon,
} from '@openshift-console/dynamic-plugin-sdk';
import { InProgressIcon } from '@patternfly/react-icons';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import {
  getOperatorCatalogCardPhaseDisplay,
  shouldShowOperatorCatalogCardPhaseDisplay,
} from '../utils/getOperatorCatalogCardPhaseDisplay';
import { getOperatorLifecycleDisplay } from '../utils/getOperatorLifecycleDisplay';

type CapabilityOperatorCatalogCardHeaderStatusProps = {
  entry: CapabilityOperatorCatalogEntry;
};

const PHASE_ICONS = {
  danger: RedExclamationCircleIcon,
  info: InProgressIcon,
  success: GreenCheckCircleIcon,
};

const CapabilityOperatorCatalogCardHeaderStatus: FC<
  CapabilityOperatorCatalogCardHeaderStatusProps
> = ({ entry }) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorItemsMap } = useVirtualizationFeaturesContext();
  const { operatorRow } = entry;

  const phaseDisplay = useMemo(() => {
    if (!shouldShowOperatorCatalogCardPhaseDisplay(operatorRow)) {
      return null;
    }

    const operatorItem = operatorItemsMap?.[operatorRow.operatorName]?.[0];
    const lifecycleInstallStatus = operatorRow.usingAlternativeSolution
      ? 'missing'
      : operatorRow.status;
    const lifecycleDisplay = getOperatorLifecycleDisplay({
      isLiveScenario,
      operatorInstallStatus: lifecycleInstallStatus,
      operatorItem,
      operatorName: operatorRow.operatorName,
    });

    return getOperatorCatalogCardPhaseDisplay({
      isLiveScenario,
      lifecycleDisplay,
      operatorItem,
      operatorRow,
      t,
    });
  }, [isLiveScenario, operatorItemsMap, operatorRow, t]);

  if (!phaseDisplay) {
    return null;
  }

  const PhaseIcon = PHASE_ICONS[phaseDisplay.variant];

  return (
    <div
      aria-label={t('Operator status')}
      className="virt-platform-capability-catalog__card-operator-status"
    >
      <div className="virt-platform-capability-catalog__card-operator-status-primary">
        <PhaseIcon aria-hidden />
        <span>{phaseDisplay.phaseText}</span>
      </div>
      {phaseDisplay.subtitle ? (
        <span className="virt-platform-capability-catalog__card-operator-status-secondary">
          {phaseDisplay.subtitle}
        </span>
      ) : null}
    </div>
  );
};

export default CapabilityOperatorCatalogCardHeaderStatus;
