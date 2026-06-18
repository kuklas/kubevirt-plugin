import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import {
  getDriftedAssetsForFeature,
  getFeatureRecommendedSettingsDisplay,
  shouldShowFeatureRecommendedSettingsLink,
} from '../utils/getFeatureRecommendedSettingsDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import RecommendedConfigurationCellContent from './RecommendedConfigurationCellContent';

type CapabilityFeatureRecommendedSettingsCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onRequestViewRecommendedSettings?: (capability: CapabilityInventoryItem) => void;
};

const CapabilityFeatureRecommendedSettingsCell: FC<
  CapabilityFeatureRecommendedSettingsCellProps
> = ({ canManageAutopilot, capability, onRequestViewRecommendedSettings }) => {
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

  const display = useMemo(
    () =>
      getFeatureRecommendedSettingsDisplay(
        capability,
        disabledAssets,
        disabledOperators,
        alignedManagedObjects,
        t,
      ),
    [alignedManagedObjects, capability, disabledAssets, disabledOperators, t],
  );

  const handleApplyRecommendedConfiguration = useCallback(() => {
    const driftedAssetNames = getDriftedAssetsForFeature(
      capability,
      disabledAssets,
      disabledOperators,
      alignedManagedObjects,
    ).map((asset) => asset.asset);

    alignManagedObjects(capability.id, driftedAssetNames);
  }, [alignManagedObjects, alignedManagedObjects, capability, disabledAssets, disabledOperators]);

  const showViewRecommendedSettings =
    Boolean(onRequestViewRecommendedSettings) && shouldShowFeatureRecommendedSettingsLink(display);

  const handleViewRecommendedSettings = useCallback(() => {
    onRequestViewRecommendedSettings?.(capability);
  }, [capability, onRequestViewRecommendedSettings]);

  if (display.kind === 'applied') {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  return (
    <Flex
      alignItems={{ default: 'alignItemsFlexStart' }}
      className="virt-platform-feature-recommended-settings-cell"
      direction={{ default: 'column' }}
      gap={{ default: 'gapXs' }}
    >
      <FlexItem>
        <RecommendedConfigurationCellContent
          onApplyRecommendedConfiguration={
            display.kind === 'out-of-sync' ? handleApplyRecommendedConfiguration : undefined
          }
          canManageAutopilot={canManageAutopilot}
          display={display}
        />
      </FlexItem>
      {showViewRecommendedSettings ? (
        <FlexItem>
          <Button onClick={handleViewRecommendedSettings} variant={ButtonVariant.link}>
            {t('View recommended settings')}
          </Button>
        </FlexItem>
      ) : null}
    </Flex>
  );
};

export default CapabilityFeatureRecommendedSettingsCell;
