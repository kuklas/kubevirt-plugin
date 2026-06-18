import React, { FC, MouseEvent } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, PopoverPosition } from '@patternfly/react-core';

import EcosystemStatusColumnHelpContent from './EcosystemStatusColumnHelpContent';
import OperatorStatusColumnHelpContent from './OperatorStatusColumnHelpContent';

const stopColumnSort = (event: MouseEvent) => {
  event.stopPropagation();
};

type OperatorStatusColumnHeaderProps = {
  useEcosystemStatusHelp?: boolean;
};

const OperatorStatusColumnHeader: FC<OperatorStatusColumnHeaderProps> = ({
  useEcosystemStatusHelp = false,
}) => {
  const { t } = useKubevirtTranslation();
  const columnLabel = useEcosystemStatusHelp ? t('Status') : t('Operators');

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
          bodyContent={
            useEcosystemStatusHelp ? (
              <EcosystemStatusColumnHelpContent />
            ) : (
              <OperatorStatusColumnHelpContent />
            )
          }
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

export default OperatorStatusColumnHeader;
