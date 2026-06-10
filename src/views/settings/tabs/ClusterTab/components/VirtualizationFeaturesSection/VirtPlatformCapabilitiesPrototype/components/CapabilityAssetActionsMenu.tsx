import React, { FC, useMemo, useState } from 'react';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Dropdown, DropdownItem, DropdownList } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { ManagedObjectAlignmentStatus } from '../utils/getManagedObjectAlignmentStatus';
import { hidesStopManagingActions } from '../utils/inventoryLayoutVariants';
import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';

type CapabilityAssetActionsCopyVariant = 'autopilot' | 'enforcement';

type CapabilityAssetActionsMenuProps = {
  alignmentStatus?: ManagedObjectAlignmentStatus | null;
  asset: ResolvedAutopilotAsset;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant: CapabilityAssetActionsCopyVariant;
  disabledAssets: Record<string, boolean>;
  onAlignManagedObject?: () => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  perAssetManagementEnabled: boolean;
};

const CapabilityAssetActionsMenu: FC<CapabilityAssetActionsMenuProps> = ({
  alignmentStatus = null,
  asset,
  canManageAutopilot,
  capability,
  copyVariant,
  disabledAssets,
  onAlignManagedObject,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  perAssetManagementEnabled,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const [isOpen, setIsOpen] = useState(false);
  const isEnforcementCopy = copyVariant === 'enforcement';
  const hideStopManagingActions = hidesStopManagingActions(layoutVariantId);
  const isAssetOptedOut = Boolean(disabledAssets?.[asset.asset]);

  const configViewTarget: AssetConfigViewTarget = useMemo(
    () => ({
      asset,
      capability,
      operatorAutopilotEnabled,
    }),
    [asset, capability, operatorAutopilotEnabled],
  );

  const alignItem =
    hideStopManagingActions &&
    alignmentStatus === 'drifted' &&
    canManageAutopilot &&
    onAlignManagedObject ? (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          onAlignManagedObject();
        }}
        key="align-managed-object"
      >
        {t('Apply recommended')}
      </DropdownItem>
    ) : null;

  const managementItem = (() => {
    if (hideStopManagingActions || !perAssetManagementEnabled || !canManageAutopilot) {
      return null;
    }

    if (isAssetOptedOut) {
      return (
        <DropdownItem
          onClick={() => {
            setIsOpen(false);
            onToggleAssetAutopilot(asset.asset, true);
          }}
          key="resume-management"
        >
          {isEnforcementCopy ? t('Use managed configuration') : t('Allow autopilot')}
        </DropdownItem>
      );
    }

    return (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          onRequestAssetOptOut({ asset, capability });
        }}
        key="stop-management"
      >
        {isEnforcementCopy ? t('Stop managing') : t('Opt out of autopilot')}
      </DropdownItem>
    );
  })();

  return (
    <Dropdown
      toggle={KebabToggle({
        'aria-label': t('Actions for {{asset}}', { asset: asset.asset }),
        isExpanded: isOpen,
        onClick: () => setIsOpen((prev) => !prev),
      })}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      popperProps={{ position: 'right' }}
    >
      <DropdownList>
        <DropdownItem
          onClick={() => {
            setIsOpen(false);
            onRequestViewConfiguration(configViewTarget);
          }}
          key="view-configuration"
        >
          {(() => {
            if (isEnforcementCopy && hideStopManagingActions) {
              return t('View details');
            }

            if (isEnforcementCopy) {
              return t('View configuration');
            }

            return t('View autopilot-managed configuration');
          })()}
        </DropdownItem>
        {alignItem}
        {managementItem}
      </DropdownList>
    </Dropdown>
  );
};

export default CapabilityAssetActionsMenu;
