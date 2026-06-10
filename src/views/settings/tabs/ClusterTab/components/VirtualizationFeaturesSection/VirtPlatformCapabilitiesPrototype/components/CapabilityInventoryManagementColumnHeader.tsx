import React, { FC } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, PopoverPosition } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import {
  getInventoryManagementColumnHelpText,
  getInventoryManagementColumnLabel,
  InventoryTableCopyVariant,
} from '../utils/inventoryTableCopyVariant';

type CapabilityInventoryManagementColumnHeaderProps = {
  copyVariant: InventoryTableCopyVariant;
};

const CapabilityInventoryManagementColumnHeader: FC<
  CapabilityInventoryManagementColumnHeaderProps
> = ({ copyVariant }) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const label = getInventoryManagementColumnLabel(copyVariant, t, layoutVariantId);
  const helpText = getInventoryManagementColumnHelpText(copyVariant, t, layoutVariantId);

  if (!helpText) {
    return <>{label}</>;
  }

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-table__management-column-header"
      gap={{ default: 'gapXs' }}
    >
      <FlexItem>{label}</FlexItem>
      <FlexItem>
        <HelpTextIcon
          bodyContent={helpText}
          helpIconClassName="virt-platform-capability-table__management-column-help"
          position={PopoverPosition.top}
        />
      </FlexItem>
    </Flex>
  );
};

export default CapabilityInventoryManagementColumnHeader;
