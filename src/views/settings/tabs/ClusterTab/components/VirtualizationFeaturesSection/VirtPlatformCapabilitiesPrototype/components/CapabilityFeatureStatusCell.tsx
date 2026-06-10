import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getCapabilityFeatureStatusDisplay } from '../utils/getCapabilityFeatureStatusDisplay';
import { getCapabilityNavigationUrl } from '../utils/getCapabilityNavigationUrl';
import { getCapabilityOperatorOverview } from '../utils/getCapabilityOperatorOverview';
import { getDriftedManagedAssets } from '../utils/getRecommendationStatusDisplay';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from '../utils/types';

import FeatureStatusLabel from './FeatureStatusLabel';

type CapabilityFeatureStatusCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
};

const CapabilityFeatureStatusCell: FC<CapabilityFeatureStatusCellProps> = ({
  canManageAutopilot,
  capability,
}) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap, operatorItemsMap, operatorResources } =
    useVirtualizationFeaturesContext();
  const {
    alignedManagedObjectsById,
    alignManagedObjects,
    alternativeOperatorsById,
    disabledAssetsById,
    disabledOperatorsById,
  } = useVirtPlatformCapabilitiesAutopilot();
  const disabledAssets = disabledAssetsById?.[capability.id];
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const alignedManagedObjects = alignedManagedObjectsById?.[capability.id];

  const display = useMemo(
    () =>
      getCapabilityFeatureStatusDisplay(capability, {
        alignedManagedObjects,
        alternativeOperatorsById,
        disabledAssets,
        disabledOperators,
        isLiveScenario,
        operatorDetailsMap,
        t,
      }),
    [
      alignedManagedObjects,
      alternativeOperatorsById,
      capability,
      disabledAssets,
      disabledOperators,
      isLiveScenario,
      operatorDetailsMap,
      t,
    ],
  );

  const assets = useMemo(
    () => resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    [capability, disabledAssets, disabledOperators],
  );

  const operatorOverview = useMemo(
    () =>
      getCapabilityOperatorOverview(
        capability,
        operatorDetailsMap,
        isLiveScenario,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap],
  );

  const viewUrl = useMemo(
    () =>
      getCapabilityNavigationUrl(
        capability,
        operatorOverview.status,
        operatorItemsMap,
        operatorResources,
        operatorDetailsMap,
        activeNamespace,
      ),
    [
      activeNamespace,
      capability,
      operatorDetailsMap,
      operatorItemsMap,
      operatorOverview.status,
      operatorResources,
    ],
  );

  const handleApply = useCallback(() => {
    const driftedAssetNames = getDriftedManagedAssets(
      assets,
      capability,
      disabledAssets,
      disabledOperators,
      alignedManagedObjects,
    ).map((asset) => asset.asset);

    alignManagedObjects(capability.id, driftedAssetNames);
  }, [
    alignManagedObjects,
    alignedManagedObjects,
    assets,
    capability,
    disabledAssets,
    disabledOperators,
  ]);

  const inlineAction = (() => {
    if (!display.action || !display.actionLabel) {
      return null;
    }

    if (display.action === 'apply') {
      if (!canManageAutopilot) {
        return null;
      }

      return (
        <Button onClick={handleApply} variant={ButtonVariant.link}>
          {display.actionLabel}
        </Button>
      );
    }

    return (
      <SettingsLink isInline to={viewUrl}>
        {display.actionLabel}
      </SettingsLink>
    );
  })();

  return (
    <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} wrap="wrap">
      <FlexItem>
        <FeatureStatusLabel display={display} />
      </FlexItem>
      {inlineAction ? <FlexItem shrink={{ default: 'shrink' }}>{inlineAction}</FlexItem> : null}
    </Flex>
  );
};

export default CapabilityFeatureStatusCell;
