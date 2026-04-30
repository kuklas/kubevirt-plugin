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
  onShowSystemLabels?: () => void;
  systemLabelCount: number;
};

const MetadataLabelsEmptyState: FC<MetadataLabelsEmptyStateProps> = ({
  onAddLabel,
  onShowSystemLabels,
  systemLabelCount,
}) => {
  const { t } = useKubevirtTranslation();
  const showSystemLink = systemLabelCount > 0 && onShowSystemLabels;

  return (
    <Bullseye className="kv-metadata-labels-empty-wrap">
      <EmptyState className="kv-metadata-labels-empty" variant={EmptyStateVariant.sm}>
        <EmptyStateBody>
          <span className="kv-metadata-labels-empty__message">
            {t('No user created labels yet.')}
          </span>
        </EmptyStateBody>
        <EmptyStateFooter>
          <EmptyStateActions>
            <Button onClick={onAddLabel} variant={ButtonVariant.primary}>
              {t('Add label')}
            </Button>
          </EmptyStateActions>
          {showSystemLink && (
            <EmptyStateActions>
              <Button onClick={onShowSystemLabels} variant={ButtonVariant.link}>
                {t('Show system-created labels ({{count}})', { count: systemLabelCount })}
              </Button>
            </EmptyStateActions>
          )}
        </EmptyStateFooter>
      </EmptyState>
    </Bullseye>
  );
};

export default MetadataLabelsEmptyState;
