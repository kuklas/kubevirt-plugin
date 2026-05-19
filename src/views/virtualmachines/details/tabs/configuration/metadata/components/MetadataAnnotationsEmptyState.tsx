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

type MetadataAnnotationsEmptyStateProps = {
  onAddAnnotation: () => void;
  onShowAdvancedView?: () => void;
  systemAnnotationCount: number;
};

const MetadataAnnotationsEmptyState: FC<MetadataAnnotationsEmptyStateProps> = ({
  onAddAnnotation,
  onShowAdvancedView,
  systemAnnotationCount,
}) => {
  const { t } = useKubevirtTranslation();
  const showAdvancedViewLink = systemAnnotationCount > 0 && onShowAdvancedView;

  return (
    <Bullseye className="kv-metadata-annotations-empty-wrap">
      <EmptyState className="kv-metadata-annotations-empty" variant={EmptyStateVariant.sm}>
        <EmptyStateBody>
          <span className="kv-metadata-annotations-empty__message">{t('No annotations yet.')}</span>
        </EmptyStateBody>
        <EmptyStateFooter>
          <EmptyStateActions>
            <Button onClick={onAddAnnotation} variant={ButtonVariant.primary}>
              {t('Add annotation')}
            </Button>
          </EmptyStateActions>
          {showAdvancedViewLink && (
            <EmptyStateActions>
              <Button onClick={onShowAdvancedView} variant={ButtonVariant.link}>
                {t('Show advanced view for system annotations ({{count}})', {
                  count: systemAnnotationCount,
                })}
              </Button>
            </EmptyStateActions>
          )}
        </EmptyStateFooter>
      </EmptyState>
    </Bullseye>
  );
};

export default MetadataAnnotationsEmptyState;
