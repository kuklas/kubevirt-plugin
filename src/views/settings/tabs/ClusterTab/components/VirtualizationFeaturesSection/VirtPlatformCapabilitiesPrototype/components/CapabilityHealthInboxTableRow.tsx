import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { getCapabilityNavigationUrl } from '../utils/getCapabilityNavigationUrl';
import {
  getCapabilityOperatorOverview,
  getMissingOperatorsForCapability,
} from '../utils/getCapabilityOperatorOverview';
import { FeatureHealthInboxDisplay } from '../utils/getFeatureHealthInboxDisplay';
import { getDriftedManagedAssets } from '../utils/getRecommendationStatusDisplay';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityAssetsExpandedPanel from './CapabilityAssetsExpandedPanel';
import CapabilityCardHelpIcon from './CapabilityCardHelpIcon';
import CapabilityInventoryTableRowActionsMenu from './CapabilityInventoryTableRowActionsMenu';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import FeatureHealthInboxActionCell from './FeatureHealthInboxActionCell';
import FeatureHealthInboxStatusCell from './FeatureHealthInboxStatusCell';

type CapabilityHealthInboxTableRowProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  display: FeatureHealthInboxDisplay;
  inventorySearch?: string;
  isExpanded: boolean;
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl?: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement?: (id: CapabilityId) => void;
  onToggleExpand: () => void;
  rowIndex: number;
};

const CapabilityHealthInboxTableRow: FC<CapabilityHealthInboxTableRowProps> = ({
  canManageAutopilot,
  capability,
  display,
  inventorySearch = '',
  isExpanded,
  onAllowAutopilot,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestOptOut,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onResumeEnforcement,
  onToggleExpand,
  rowIndex,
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
    setAssetAutopilotEnabled,
  } = useVirtPlatformCapabilitiesAutopilot();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle } =
    useInstallPlatformBundle();

  const disabledAssets = disabledAssetsById?.[capability.id] ?? {};
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const alignedManagedObjects = alignedManagedObjectsById?.[capability.id];
  const assets = useMemo(
    () => resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    [capability, disabledAssets, disabledOperators],
  );
  const hasOperators = filterBundleOperatorNames(capability.operators).length > 0;
  const isExpandable = hasOperators || assets.length > 0;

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

  const missingOperators = useMemo(
    () =>
      getMissingOperatorsForCapability(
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

  const handleInstall = useCallback(() => {
    installBundle(buildOperatorsToInstall(missingOperators));
  }, [installBundle, missingOperators]);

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

    if (display.action === 'install') {
      if (!canInstallOperatorsLoaded || !canInstallOperators || !canManageAutopilot) {
        return null;
      }

      return (
        <Button onClick={handleInstall} variant={ButtonVariant.link}>
          {display.actionLabel}
        </Button>
      );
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
    <Tbody isExpanded={isExpanded}>
      <Tr data-test={`virt-platform-capability-row-${capability.id}`}>
        {isExpandable ? (
          <Td
            expand={{
              expandId: `capability-${capability.id}`,
              isExpanded,
              onToggle: onToggleExpand,
              rowIndex,
            }}
            className="virt-platform-cascade-table__expand-cell"
          />
        ) : (
          <Td className="virt-platform-cascade-table__expand-cell" />
        )}
        <Td className="virt-platform-health-inbox__feature-cell" dataLabel={t('Feature')}>
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} wrap="wrap">
            <FlexItem>
              <span className="virt-platform-capability-table__capability-name">
                {capability.title}
              </span>
            </FlexItem>
            <FlexItem shrink={{ default: 'shrink' }}>
              <CapabilityCardHelpIcon capability={capability} />
            </FlexItem>
          </Flex>
        </Td>
        <Td className="virt-platform-health-inbox__status-cell" dataLabel={t('Status')}>
          <FeatureHealthInboxStatusCell display={display} />
        </Td>
        <Td className="virt-platform-health-inbox__action-cell" dataLabel={t('Action')}>
          <FeatureHealthInboxActionCell>{inlineAction}</FeatureHealthInboxActionCell>
        </Td>
        <Td className="virt-platform-capability-table__actions-cell" dataLabel={t('Actions')}>
          <CapabilityInventoryTableRowActionsMenu
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            copyVariant="enforcement"
            onAllowAutopilot={onAllowAutopilot}
            onRequestManualControl={onRequestManualControl ?? onRequestOptOut}
            onRequestOptOut={onRequestOptOut}
            onRequestUninstallAll={onRequestUninstallAll}
            onResumeEnforcement={onResumeEnforcement ?? onAllowAutopilot}
          />
        </Td>
      </Tr>
      {isExpandable && (
        <Tr isExpanded={isExpanded}>
          <Td colSpan={5} noPadding>
            <ExpandableRowContent>
              <CapabilityAssetsExpandedPanel
                onToggleAssetAutopilot={(assetName, enabled) =>
                  setAssetAutopilotEnabled(capability.id, assetName, enabled)
                }
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                copyVariant="enforcement"
                disabledAssets={disabledAssets}
                inventorySearch={inventorySearch}
                onRequestAssetOptOut={onRequestAssetOptOut}
                onRequestOperatorOptOut={onRequestOperatorOptOut}
                onRequestOperatorUninstall={onRequestOperatorUninstall}
                onRequestViewConfiguration={onRequestViewConfiguration}
              />
            </ExpandableRowContent>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

export default CapabilityHealthInboxTableRow;
