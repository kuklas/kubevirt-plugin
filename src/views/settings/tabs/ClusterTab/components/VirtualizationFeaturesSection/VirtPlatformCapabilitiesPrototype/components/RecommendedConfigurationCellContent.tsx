import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';

import { RecommendedConfigurationDisplay } from '../utils/getRecommendedConfigurationDisplay';

import RecommendedConfigurationStatusLabel from './RecommendedConfigurationStatusLabel';

type RecommendedConfigurationCellContentProps = {
  canManageAutopilot: boolean;
  display: RecommendedConfigurationDisplay;
  onApplyRecommendedConfiguration?: () => void;
};

const RecommendedConfigurationCellContent: FC<RecommendedConfigurationCellContentProps> = ({
  canManageAutopilot,
  display,
  onApplyRecommendedConfiguration,
}) => {
  const { t } = useKubevirtTranslation();
  const showApplyAction =
    display.kind === 'out-of-sync' && canManageAutopilot && onApplyRecommendedConfiguration;

  if (!showApplyAction) {
    return <RecommendedConfigurationStatusLabel display={display} />;
  }

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-table__row-inline virt-platform-recommended-configuration-cell"
      gap={{ default: 'gapSm' }}
      wrap="wrap"
    >
      <FlexItem>
        <RecommendedConfigurationStatusLabel display={display} />
      </FlexItem>
      <FlexItem>
        <Button onClick={onApplyRecommendedConfiguration} variant={ButtonVariant.link}>
          {t('Apply recommended')}
        </Button>
      </FlexItem>
    </Flex>
  );
};

export default RecommendedConfigurationCellContent;
