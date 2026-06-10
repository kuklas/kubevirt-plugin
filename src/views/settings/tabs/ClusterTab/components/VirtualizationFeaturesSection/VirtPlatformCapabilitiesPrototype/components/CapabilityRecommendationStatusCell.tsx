import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import {
  getCapabilityRecommendationStatus,
  getDriftedManagedAssets,
} from '../utils/getRecommendationStatusDisplay';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from '../utils/types';

import RecommendationStatusCellContent from './RecommendationStatusCellContent';

type CapabilityRecommendationStatusCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
};

const CapabilityRecommendationStatusCell: FC<CapabilityRecommendationStatusCellProps> = ({
  canManageAutopilot,
  capability,
}) => {
  const { t } = useKubevirtTranslation();
  const {
    alignedManagedObjectsById,
    alignManagedObjects,
    disabledAssetsById,
    disabledOperatorsById,
  } = useVirtPlatformCapabilitiesAutopilot();
  const disabledAssets = disabledAssetsById?.[capability.id];
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const alignedManagedObjects = alignedManagedObjectsById?.[capability.id];

  const assets = useMemo(
    () => resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    [capability, disabledAssets, disabledOperators],
  );

  const display = useMemo(
    () =>
      getCapabilityRecommendationStatus(
        capability,
        disabledAssets,
        disabledOperators,
        alignedManagedObjects,
        t,
      ),
    [alignedManagedObjects, capability, disabledAssets, disabledOperators, t],
  );

  const handleApplyRecommendations = () => {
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
    <RecommendationStatusCellContent
      canManageAutopilot={canManageAutopilot}
      display={display}
      onApplyRecommendations={handleApplyRecommendations}
    />
  );
};

export default CapabilityRecommendationStatusCell;
