import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';
import { Td, Tr } from '@patternfly/react-table';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { getManagedAssetDisplayLabel } from '../utils/getManagedAssetDisplayLabel';
import { getManagedObjectAlignmentStatus } from '../utils/getManagedObjectAlignmentStatus';
import { usesOperatorBundleManagedObjectsPresentation } from '../utils/inventoryLayoutVariants';
import {
  getInventoryManagementColumnLabel,
  usesRecommendedConfigurationColumn as isRecommendedConfigurationColumn,
} from '../utils/inventoryTableCopyVariant';
import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import CapabilityAssetActionsMenu from './CapabilityAssetActionsMenu';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import EnforcedAssetStatusLabel from './EnforcedAssetStatusLabel';
import ManagedObjectAlignmentStatusLabel from './ManagedObjectAlignmentStatusLabel';

type EnforcedAssetTableRowProps = {
  asset: ResolvedAutopilotAsset;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  isHighlighted?: boolean;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  perAssetManagementEnabled: boolean;
};

const EnforcedAssetTableRow: FC<EnforcedAssetTableRowProps> = ({
  asset,
  canManageAutopilot,
  capability,
  disabledAssets,
  isHighlighted = false,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  perAssetManagementEnabled,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const useFriendlySettingLabels = usesOperatorBundleManagedObjectsPresentation(layoutVariantId);
  const showRecommendedConfigurationColumn = isRecommendedConfigurationColumn(
    'enforcement',
    layoutVariantId,
  );
  const { alignedManagedObjectsById, alignManagedObject } = useVirtPlatformCapabilitiesAutopilot();
  const alignedManagedObjects = alignedManagedObjectsById[capability.id];
  const showAlignmentStatus = usesOperatorBundleManagedObjectsPresentation(layoutVariantId);
  const assetLabel = useFriendlySettingLabels
    ? getManagedAssetDisplayLabel(asset.asset, t)
    : asset.asset;
  const configViewTarget: AssetConfigViewTarget = useMemo(
    () => ({
      asset,
      capability,
      operatorAutopilotEnabled,
    }),
    [asset, capability, operatorAutopilotEnabled],
  );
  const alignmentStatus = useMemo(
    () =>
      showAlignmentStatus
        ? getManagedObjectAlignmentStatus(
            asset,
            capability.autopilotEnabled,
            operatorAutopilotEnabled,
            disabledAssets,
            alignedManagedObjects,
          )
        : null,
    [
      alignedManagedObjects,
      asset,
      capability.autopilotEnabled,
      disabledAssets,
      operatorAutopilotEnabled,
      showAlignmentStatus,
    ],
  );

  const statusCell = useMemo(() => {
    if (!showAlignmentStatus) {
      return <EnforcedAssetStatusLabel status={asset.status} />;
    }

    if (!alignmentStatus) {
      return <span className="virt-platform-capability-table__action-muted">—</span>;
    }

    if (alignmentStatus === 'drifted' && canManageAutopilot) {
      return (
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capability-table__row-inline virt-platform-recommended-configuration-cell"
          gap={{ default: 'gapSm' }}
          wrap="wrap"
        >
          <FlexItem>
            <ManagedObjectAlignmentStatusLabel status={alignmentStatus} />
          </FlexItem>
          <FlexItem>
            <Button
              onClick={() => alignManagedObject(capability.id, asset.asset)}
              variant={ButtonVariant.link}
            >
              {t('Apply recommended')}
            </Button>
          </FlexItem>
        </Flex>
      );
    }

    return <ManagedObjectAlignmentStatusLabel status={alignmentStatus} />;
  }, [
    alignManagedObject,
    alignmentStatus,
    asset.asset,
    asset.status,
    canManageAutopilot,
    capability.id,
    showAlignmentStatus,
    t,
  ]);

  return (
    <Tr
      className={isHighlighted ? 'virt-platform-inventory-navigation__highlighted-row' : undefined}
      data-test={`virt-platform-asset-${asset.asset}`}
    >
      <Td className="virt-platform-cascade-table__expand-cell" />
      <Td
        className="virt-platform-cascade-table__name-cell"
        dataLabel={useFriendlySettingLabels ? t('Setting') : t('Configured object')}
      >
        <span className="virt-platform-cascade-table__name-indent--asset">
          <Button
            className="virt-platform-cascade-table__asset-link"
            onClick={() => onRequestViewConfiguration(configViewTarget)}
            variant={ButtonVariant.link}
          >
            {assetLabel}
          </Button>
        </span>
      </Td>
      {!useFriendlySettingLabels && <Td className="virt-platform-cascade-table__installed-cell" />}
      <Td
        dataLabel={
          showRecommendedConfigurationColumn
            ? getInventoryManagementColumnLabel('enforcement', t, layoutVariantId)
            : t('Status')
        }
        className="virt-platform-cascade-table__management-cell"
      >
        {statusCell}
      </Td>
      <Td className="virt-platform-cascade-table__actions-cell" dataLabel={t('Actions')}>
        <CapabilityAssetActionsMenu
          alignmentStatus={alignmentStatus}
          asset={asset}
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          copyVariant="enforcement"
          disabledAssets={disabledAssets}
          onAlignManagedObject={() => alignManagedObject(capability.id, asset.asset)}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestViewConfiguration={onRequestViewConfiguration}
          onToggleAssetAutopilot={onToggleAssetAutopilot}
          operatorAutopilotEnabled={operatorAutopilotEnabled}
          perAssetManagementEnabled={perAssetManagementEnabled}
        />
      </Td>
    </Tr>
  );
};

export default EnforcedAssetTableRow;
