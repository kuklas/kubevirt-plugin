import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Alert,
  AlertActionLink,
  AlertVariant,
  Content,
  ContentVariants,
} from '@patternfly/react-core';

import { FeatureHealthInboxSummary } from '../utils/getFeatureHealthInboxSummary';

type FeatureHealthInboxBannerProps = {
  onReviewItems?: () => void;
  summary: FeatureHealthInboxSummary;
};

const FeatureHealthInboxBanner: FC<FeatureHealthInboxBannerProps> = ({
  onReviewItems,
  summary,
}) => {
  const { t } = useKubevirtTranslation();

  if (summary.kind === 'all-good') {
    return (
      <Alert
        className="virt-platform-feature-health-inbox__banner"
        isInline
        title={summary.title}
        variant={AlertVariant.success}
      >
        <Content component={ContentVariants.small}>
          {t(
            'OpenShift Virtualization is maintaining recommended settings for {{count}} features.',
            { count: summary.totalCount },
          )}
        </Content>
      </Alert>
    );
  }

  return (
    <Alert
      actionLinks={
        onReviewItems ? (
          <AlertActionLink onClick={onReviewItems}>{t('Review items')}</AlertActionLink>
        ) : undefined
      }
      className="virt-platform-feature-health-inbox__banner"
      isInline
      title={summary.title}
      variant={AlertVariant.warning}
    >
      <Content component={ContentVariants.small}>
        {t('Install operators or apply recommendations to finish setting up these features.')}
      </Content>
    </Alert>
  );
};

export default FeatureHealthInboxBanner;
