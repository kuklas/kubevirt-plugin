import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorManagedAssets } from '../utils/getOperatorManagedAssets';
import { getDriftedManagedAssets } from '../utils/getRecommendationStatusDisplay';
import { getOperatorRecommendedConfigurationDisplay } from '../utils/getRecommendedConfigurationDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import RecommendedConfigurationCellContent from './RecommendedConfigurationCellContent';

type CapabilityOperatorRecommendedConfigurationCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  operatorRow: CapabilityOperatorRow;
};

const CapabilityOperatorRecommendedConfigurationCell: FC<
  CapabilityOperatorRecommendedConfigurationCellProps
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
      getOperatorRecommendedConfigurationDisplay(
        capability,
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
      operatorRow.status,
      t,
    ],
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

export default CapabilityOperatorRecommendedConfigurationCell;
