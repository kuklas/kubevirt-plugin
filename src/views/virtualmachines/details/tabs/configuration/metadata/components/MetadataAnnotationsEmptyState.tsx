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
  onShowSystemAnnotations?: () => void;
  systemAnnotationCount: number;
};

const MetadataAnnotationsEmptyState: FC<MetadataAnnotationsEmptyStateProps> = ({
  onAddAnnotation,
  onShowSystemAnnotations,
  systemAnnotationCount,
}) => {
  const { t } = useKubevirtTranslation();
  const showSystemLink = systemAnnotationCount > 0 && onShowSystemAnnotations;

  return (
    <Bullseye className="kv-metadata-annotations-empty-wrap">
      <EmptyState className="kv-metadata-annotations-empty" variant={EmptyStateVariant.sm}>
        <EmptyStateBody>
          <span className="kv-metadata-annotations-empty__message">
            {t('No user created annotations yet.')}
          </span>
        </EmptyStateBody>
        <EmptyStateFooter>
          <EmptyStateActions>
            <Button onClick={onAddAnnotation} variant={ButtonVariant.primary}>
              {t('Add annotations')}
            </Button>
          </EmptyStateActions>
          {showSystemLink && (
            <EmptyStateActions>
              <Button onClick={onShowSystemAnnotations} variant={ButtonVariant.link}>
                {t('Show system-created annotations ({{count}})', { count: systemAnnotationCount })}
              </Button>
            </EmptyStateActions>
          )}
        </EmptyStateFooter>
      </EmptyState>
    </Bullseye>
  );
};

export default MetadataAnnotationsEmptyState;
