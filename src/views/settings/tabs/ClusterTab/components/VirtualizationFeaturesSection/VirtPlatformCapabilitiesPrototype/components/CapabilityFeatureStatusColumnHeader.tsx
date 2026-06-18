import React, { FC, MouseEvent } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, PopoverPosition } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { usesOperatorBundleInstallChoiceInventory } from '../utils/inventoryLayoutVariants';

import FeatureStatusColumnHelpContent from './FeatureStatusColumnHelpContent';

const stopColumnSort = (event: MouseEvent) => {
  event.stopPropagation();
};

const CapabilityFeatureStatusColumnHeader: FC = () => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const isInstallChoiceLayout = usesOperatorBundleInstallChoiceInventory(layoutVariantId);
  const columnLabel = isInstallChoiceLayout ? t('Status') : t('Status (Operator / Configuration)');

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-table__status-column-header"
      gap={{ default: 'gapXs' }}
    >
      <FlexItem>{columnLabel}</FlexItem>
      <FlexItem
        className="virt-platform-capability-table__status-column-help-wrapper"
        onClick={stopColumnSort}
        onMouseDown={stopColumnSort}
      >
        <HelpTextIcon
          bodyContent={<FeatureStatusColumnHelpContent />}
          buttonAriaLabel={t('{{column}} column help', { column: columnLabel })}
          hasAutoWidth
          helpIconClassName="virt-platform-capability-table__status-column-help"
          onClick={stopColumnSort}
          position={PopoverPosition.top}
        />
      </FlexItem>
    </Flex>
  );
};

export default CapabilityFeatureStatusColumnHeader;
