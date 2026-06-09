import React, { FC, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Dropdown, DropdownItem, DropdownList, MenuToggle } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { InventoryLayoutVariantId } from '../utils/inventoryLayoutVariants';

type InventoryLayoutSwitcherProps = {
  isCompact?: boolean;
};

const InventoryLayoutSwitcher: FC<InventoryLayoutSwitcherProps> = ({ isCompact = false }) => {
  const { t } = useKubevirtTranslation();
  const { activeLayoutVariant, layoutVariantId, layoutVariants, setLayoutVariantId } =
    useVirtCapabilityDemo();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const onSelectLayout = (id: InventoryLayoutVariantId) => {
    setLayoutVariantId(id);
    setIsMenuOpen(false);
  };

  return (
    <Dropdown
      toggle={(toggleRef) => (
        <MenuToggle
          aria-describedby={isCompact ? 'virt-platform-layout-description' : undefined}
          aria-label={t('Platform capabilities layout')}
          className="virt-platform-demo-banner__layout-toggle"
          data-test="virt-platform-inventory-layout"
          isExpanded={isMenuOpen}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          ref={toggleRef}
          title={isCompact ? activeLayoutVariant.description : undefined}
        >
          {activeLayoutVariant.label}
        </MenuToggle>
      )}
      isOpen={isMenuOpen}
      onOpenChange={setIsMenuOpen}
      popperProps={{ position: 'left' }}
    >
      <DropdownList>
        {layoutVariants.map((variant) => (
          <DropdownItem
            data-test={`virt-platform-inventory-layout-${variant.id}`}
            isSelected={variant.id === layoutVariantId}
            key={variant.id}
            onClick={() => onSelectLayout(variant.id)}
          >
            {variant.label}
          </DropdownItem>
        ))}
      </DropdownList>
    </Dropdown>
  );
};

export default InventoryLayoutSwitcher;
