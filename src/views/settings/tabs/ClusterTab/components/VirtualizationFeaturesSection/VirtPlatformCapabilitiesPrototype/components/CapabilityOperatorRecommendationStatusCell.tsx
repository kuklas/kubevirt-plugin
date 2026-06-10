import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorManagedAssets } from '../utils/getOperatorManagedAssets';
import {
  getDriftedManagedAssets,
  getOperatorRecommendationStatus,
} from '../utils/getRecommendationStatusDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import RecommendationStatusCellContent from './RecommendationStatusCellContent';

type CapabilityOperatorRecommendationStatusCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  operatorRow: CapabilityOperatorRow;
};

const CapabilityOperatorRecommendationStatusCell: FC<
  CapabilityOperatorRecommendationStatusCellProps
> = ({ canManageAutopilot, capability, operatorRow }) => {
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
    () =>
      getOperatorManagedAssets(
        capability,
        operatorRow.operatorName,
        disabledAssets,
        disabledOperators,
      ),
    [capability, disabledAssets, disabledOperators, operatorRow.operatorName],
  );

  const display = useMemo(
    () =>
      getOperatorRecommendationStatus(
        capability,
        operatorRow.operatorName,
        operatorRow.status,
        assets,
        disabledAssets,
        disabledOperators,
        alignedManagedObjects,
        t,
      ),
    [
      alignedManagedObjects,
      assets,
      capability,
      disabledAssets,
      disabledOperators,
      operatorRow.operatorName,
      operatorRow.status,
      t,
    ],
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

export default CapabilityOperatorRecommendationStatusCell;
