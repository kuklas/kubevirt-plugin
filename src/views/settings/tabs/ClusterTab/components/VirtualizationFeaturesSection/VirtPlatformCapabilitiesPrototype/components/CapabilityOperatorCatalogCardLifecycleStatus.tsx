import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import {
  CapabilityOperatorCatalogEntry,
  isOperatorCatalogEntryInstalled,
} from '../utils/capabilityOperatorCatalogEntries';
import { getOperatorLifecycleDisplay } from '../utils/getOperatorLifecycleDisplay';

import CapabilityOperatorLifecycleStatusLabel from './CapabilityOperatorLifecycleStatusLabel';

type CapabilityOperatorCatalogCardLifecycleStatusProps = {
  entry: CapabilityOperatorCatalogEntry;
};

const CapabilityOperatorCatalogCardLifecycleStatus: FC<
  CapabilityOperatorCatalogCardLifecycleStatusProps
> = ({ entry }) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorItemsMap } = useVirtualizationFeaturesContext();
  const { operatorRow } = entry;

  const lifecycleDisplay = useMemo(() => {
    if (!isOperatorCatalogEntryInstalled(entry)) {
      return null;
    }

    const operatorItem = operatorItemsMap?.[operatorRow.operatorName]?.[0];
    const lifecycleInstallStatus = operatorRow.usingAlternativeSolution
      ? 'missing'
      : operatorRow.status;

    return getOperatorLifecycleDisplay({
      isLiveScenario,
      operatorInstallStatus: lifecycleInstallStatus,
      operatorItem,
      operatorName: operatorRow.operatorName,
    });
  }, [entry, isLiveScenario, operatorItemsMap, operatorRow]);

  if (!lifecycleDisplay || lifecycleDisplay.lifecycleStatus === 'none') {
    return null;
  }

  return (
    <div
      aria-label={t('Operator status')}
      className="virt-platform-capability-catalog__card-footer"
    >
      <CapabilityOperatorLifecycleStatusLabel lifecycleStatus={lifecycleDisplay.lifecycleStatus} />
    </div>
  );
};

export default CapabilityOperatorCatalogCardLifecycleStatus;
