import React, { FC, useState } from 'react';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Dropdown, DropdownItem, DropdownList } from '@patternfly/react-core';

import { getCapabilityEnforcementDisplay } from '../utils/getCapabilityEnforcementDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityCardActionsMenuProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
};

const CapabilityCardActionsMenu: FC<CapabilityCardActionsMenuProps> = ({
  canManageAutopilot,
  capability,
  onRequestManualControl,
}) => {
  const { t } = useKubevirtTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const display = getCapabilityEnforcementDisplay(capability, t);

  if (display.action !== 'manual-control') {
    return null;
  }

  if (!canManageAutopilot) {
    return (
      <InsufficientPermissionsTooltip showTooltip>
        <span className="virt-platform-capability-card__action-muted">—</span>
      </InsufficientPermissionsTooltip>
    );
  }

  return (
    <Dropdown
      toggle={KebabToggle({
        'aria-label': t('Actions for {{capability}}', { capability: capability.title }),
        id: `virt-platform-capability-card-actions-${capability.id}`,
        isExpanded: isOpen,
        onClick: () => setIsOpen(!isOpen),
      })}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      popperProps={{ position: 'right' }}
    >
      <DropdownList>
        <DropdownItem
          onClick={() => {
            onRequestManualControl(capability);
            setIsOpen(false);
          }}
          data-test={`virt-platform-capability-manual-control-${capability.id}`}
        >
          {t('Take manual control')}
        </DropdownItem>
      </DropdownList>
    </Dropdown>
  );
};

export default CapabilityCardActionsMenu;
