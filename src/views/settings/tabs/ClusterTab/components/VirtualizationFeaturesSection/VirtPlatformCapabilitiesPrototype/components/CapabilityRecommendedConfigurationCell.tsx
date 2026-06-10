import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getCapabilityOperatorRows } from '../utils/getCapabilityOperatorOverview';
import { getDriftedManagedAssets } from '../utils/getRecommendationStatusDisplay';
import { getCapabilityRecommendedConfigurationDisplay } from '../utils/getRecommendedConfigurationDisplay';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from '../utils/types';

import RecommendedConfigurationCellContent from './RecommendedConfigurationCellContent';

type CapabilityRecommendedConfigurationCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
};

const CapabilityRecommendedConfigurationCell: FC<CapabilityRecommendedConfigurationCellProps> = ({
  canManageAutopilot,
  capability,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const {
    alignedManagedObjectsById,
    alignManagedObjects,
    disabledAssetsById,
    disabledOperatorsById,
  } = useVirtPlatformCapabilitiesAutopilot();
  const isLiveScenario = scenarioId === 'live';
  const disabledAssets = disabledAssetsById?.[capability.id];
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const alignedManagedObjects = alignedManagedObjectsById?.[capability.id];

  const operatorRows = useMemo(
    () => getCapabilityOperatorRows(capability, operatorDetailsMap, isLiveScenario, t),
    [capability, isLiveScenario, operatorDetailsMap, t],
  );

  const assets = useMemo(
    () => resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    [capability, disabledAssets, disabledOperators],
  );

  const display = useMemo(
    () =>
      getCapabilityRecommendedConfigurationDisplay(
        capability,
        operatorRows,
        disabledAssets,
        disabledOperators,
        alignedManagedObjects,
        t,
      ),
    [alignedManagedObjects, capability, disabledAssets, disabledOperators, operatorRows, t],
  );

  const handleApplyRecommendedConfiguration = () => {
    const driftedAssetNames = getDriftedManagedAssets(
      assets,
      capability,
      disabledAssets,
      disabledOperators,
      alignedManagedObjects,
    ).map((asset) => asset.asset);

    alignManagedObjects(capability.id, driftedAssetNames);
  };

  return (
    <RecommendedConfigurationCellContent
      canManageAutopilot={canManageAutopilot}
      display={display}
      onApplyRecommendedConfiguration={handleApplyRecommendedConfiguration}
    />
  );
};

export default CapabilityRecommendedConfigurationCell;
