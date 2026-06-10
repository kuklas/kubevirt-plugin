import React, { FC } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, PopoverPosition } from '@patternfly/react-core';

export type RecommendationStatusColumnVariant = 'feature-status' | 'operator-recommendations';

type RecommendationStatusColumnHeaderProps = {
  variant: RecommendationStatusColumnVariant;
};

const RecommendationStatusColumnHeader: FC<RecommendationStatusColumnHeaderProps> = ({
  variant,
}) => {
  const { t } = useKubevirtTranslation();
  const label = variant === 'feature-status' ? t('Status') : t('Recommended settings');
  const helpText = t(
    'OpenShift Virtualization applies and keeps recommended settings for each feature. Review or realign them if the cluster changes.',
  );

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

export default RecommendationStatusColumnHeader;
