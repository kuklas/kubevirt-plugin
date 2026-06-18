import React, { FC, MouseEvent } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, PopoverPosition } from '@patternfly/react-core';

import RecommendedSettingsColumnHelpContent from './RecommendedSettingsColumnHelpContent';

const stopColumnSort = (event: MouseEvent) => {
  event.stopPropagation();
};

const RecommendedSettingsColumnHeader: FC = () => {
  const { t } = useKubevirtTranslation();
  const columnLabel = t('Settings');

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
          bodyContent={<RecommendedSettingsColumnHelpContent />}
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

export default RecommendedSettingsColumnHeader;
