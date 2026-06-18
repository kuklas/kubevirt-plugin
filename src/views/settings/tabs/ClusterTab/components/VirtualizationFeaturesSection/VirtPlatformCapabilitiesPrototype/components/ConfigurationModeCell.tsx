import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import { ExclamationTriangleIcon } from '@patternfly/react-icons';

import { ConfigurationMode, ConfigurationModeDisplay } from '../utils/getConfigurationModeDisplay';

const getModeLabel = (mode: ConfigurationMode, t: (key: string) => string): string => {
  if (mode === 'recommended') {
    return t('Recommended');
  }

  if (mode === 'mixed') {
    return t('Mixed');
  }

  return t('Manual');
};

type ConfigurationModeCellProps = {
  display: ConfigurationModeDisplay;
  onViewRecommendedSettings?: () => void;
  showReviewRecommendationLink?: boolean;
};

const ConfigurationModeCell: FC<ConfigurationModeCellProps> = ({
  display,
  onViewRecommendedSettings,
  showReviewRecommendationLink = true,
}) => {
  const { t } = useKubevirtTranslation();
  const modeLabel = getModeLabel(display.mode, t);
  const reviewLinkLabel =
    display.attentionKind === 'new-recommendation'
      ? t('Review recommendation')
      : t('View recommended settings');

  if (display.mode === 'not-applicable') {
    const dash = <span className="virt-platform-capability-card__action-muted">—</span>;

    if (display.helpText) {
      return <Tooltip content={display.helpText}>{dash}</Tooltip>;
    }

    return dash;
  }

  if (!display.needsAttention) {
    const plainText = <span>{modeLabel}</span>;

    if (display.helpText) {
      return <Tooltip content={display.helpText}>{plainText}</Tooltip>;
    }

    return plainText;
  }

  const isApplying = display.attentionKind === 'applying';

  const attentionContent = (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-configuration-mode-cell"
      gap={{ default: 'gapSm' }}
    >
      <FlexItem className="virt-platform-configuration-mode-cell__mode">
        {isApplying ? (
          modeLabel
        ) : (
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapXs' }}>
            <FlexItem>{modeLabel}</FlexItem>
            <FlexItem>
              <ExclamationTriangleIcon
                aria-label={t('Requires attention')}
                className="virt-platform-configuration-mode-cell__warning-icon"
              />
            </FlexItem>
          </Flex>
        )}
      </FlexItem>
      {display.attentionDetail ? (
        <FlexItem className="virt-platform-configuration-mode-cell__attention-detail">
          {display.attentionDetail}
        </FlexItem>
      ) : null}
      {display.showViewRecommendedSettings &&
      showReviewRecommendationLink &&
      onViewRecommendedSettings ? (
        <FlexItem className="virt-platform-configuration-mode-cell__action">
          <Button onClick={onViewRecommendedSettings} variant={ButtonVariant.link}>
            {reviewLinkLabel}
          </Button>
        </FlexItem>
      ) : null}
    </Flex>
  );

  if (display.helpText) {
    return <Tooltip content={display.helpText}>{attentionContent}</Tooltip>;
  }

  return attentionContent;
};

export default ConfigurationModeCell;
