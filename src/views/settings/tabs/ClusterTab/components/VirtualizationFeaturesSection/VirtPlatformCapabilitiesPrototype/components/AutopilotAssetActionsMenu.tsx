import React, { FC, useState } from 'react';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Dropdown, DropdownItem, DropdownList } from '@patternfly/react-core';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';

type AutopilotAssetActionsMenuProps = {
  asset: ResolvedAutopilotAsset;
  onRequestViewConfigChanges: (target: AssetConfigViewTarget) => void;
  target: AssetConfigViewTarget;
};

const AutopilotAssetActionsMenu: FC<AutopilotAssetActionsMenuProps> = ({
  asset,
  onRequestViewConfigChanges,
  target,
}) => {
  const { t } = useKubevirtTranslation();
  const [isOpen, setIsOpen] = useState(false);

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
            onRequestViewConfigChanges(target);
          }}
          key="view-changes"
        >
          {t('View autopilot-managed configuration')}
        </DropdownItem>
      </DropdownList>
    </Dropdown>
  );
};

export default AutopilotAssetActionsMenu;
