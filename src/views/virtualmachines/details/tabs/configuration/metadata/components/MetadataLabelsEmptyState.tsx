import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Bullseye,
  Button,
  ButtonVariant,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
  EmptyStateVariant,
} from '@patternfly/react-core';

type MetadataLabelsEmptyStateProps = {
  onAddLabel: () => void;
  onShowAdvancedView?: () => void;
  systemLabelCount: number;
};

const MetadataLabelsEmptyState: FC<MetadataLabelsEmptyStateProps> = ({
  onAddLabel,
  onShowAdvancedView,
  systemLabelCount,
}) => {
  const { t } = useKubevirtTranslation();
  const showAdvancedViewLink = systemLabelCount > 0 && onShowAdvancedView;

  return (
    <Bullseye className="kv-metadata-labels-empty-wrap">
      <EmptyState className="kv-metadata-labels-empty" variant={EmptyStateVariant.sm}>
        <EmptyStateBody>
          <span className="kv-metadata-labels-empty__message">{t('No labels yet.')}</span>
        </EmptyStateBody>
        <EmptyStateFooter>
          <EmptyStateActions>
            <Button onClick={onAddLabel} variant={ButtonVariant.primary}>
              {t('Add label')}
            </Button>
          </EmptyStateActions>
          {showAdvancedViewLink && (
            <EmptyStateActions>
              <Button onClick={onShowAdvancedView} variant={ButtonVariant.link}>
                {t('Show advanced view for system labels ({{count}})', { count: systemLabelCount })}
              </Button>
            </EmptyStateActions>
          )}
        </EmptyStateFooter>
      </EmptyState>
    </Bullseye>
  );
};

export default MetadataLabelsEmptyState;
