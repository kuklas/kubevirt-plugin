import React, { FC, useMemo, useState } from 'react';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Dropdown, DropdownItem, DropdownList } from '@patternfly/react-core';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';

type CapabilityAssetActionsCopyVariant = 'autopilot' | 'enforcement';

type CapabilityAssetActionsMenuProps = {
  asset: ResolvedAutopilotAsset;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant: CapabilityAssetActionsCopyVariant;
  disabledAssets: Record<string, boolean>;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  perAssetManagementEnabled: boolean;
};

const CapabilityAssetActionsMenu: FC<CapabilityAssetActionsMenuProps> = ({
  asset,
  canManageAutopilot,
  capability,
  copyVariant,
  disabledAssets,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  perAssetManagementEnabled,
}) => {
  const { t } = useKubevirtTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const isEnforcementCopy = copyVariant === 'enforcement';
  const isAssetOptedOut = Boolean(disabledAssets?.[asset.asset]);

  const configViewTarget: AssetConfigViewTarget = useMemo(
    () => ({
      asset,
      capability,
      operatorAutopilotEnabled,
    }),
    [asset, capability, operatorAutopilotEnabled],
  );

  const managementItem = (() => {
    if (!perAssetManagementEnabled || !canManageAutopilot) {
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
          {isEnforcementCopy ? t('View configuration') : t('View autopilot-managed configuration')}
        </DropdownItem>
        {managementItem}
      </DropdownList>
    </Dropdown>
  );
};

export default CapabilityAssetActionsMenu;
