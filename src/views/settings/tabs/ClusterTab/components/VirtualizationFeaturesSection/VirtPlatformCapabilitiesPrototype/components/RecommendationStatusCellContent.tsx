import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';

import { RecommendationStatusDisplay } from '../utils/getRecommendationStatusDisplay';

import RecommendationStatusLabel from './RecommendationStatusLabel';

type RecommendationStatusCellContentProps = {
  canManageAutopilot: boolean;
  display: RecommendationStatusDisplay;
  onApplyRecommendations?: () => void;
};

const RecommendationStatusCellContent: FC<RecommendationStatusCellContentProps> = ({
  canManageAutopilot,
  display,
  onApplyRecommendations,
}) => {
  const { t } = useKubevirtTranslation();
  const showApplyAction =
    display.kind === 'out-of-sync' && canManageAutopilot && onApplyRecommendations;

  if (!showApplyAction) {
    return <RecommendationStatusLabel display={display} />;
  }

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-table__row-inline"
      gap={{ default: 'gapSm' }}
    >
      <FlexItem>
        <RecommendationStatusLabel display={display} />
      </FlexItem>
      <FlexItem>
        <Button onClick={onApplyRecommendations} variant={ButtonVariant.link}>
          {t('Apply recommended')}
        </Button>
      </FlexItem>
    </Flex>
  );
};

export default RecommendationStatusCellContent;
