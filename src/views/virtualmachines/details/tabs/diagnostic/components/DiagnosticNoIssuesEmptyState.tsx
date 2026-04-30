import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { EmptyState, EmptyStateBody } from '@patternfly/react-core';
import { CheckCircleIcon } from '@patternfly/react-icons';

type DiagnosticNoIssuesEmptyStateProps = {
  /** When set, replaces the default “everything is okay” body text. */
  description?: string;
  title?: string;
};

const DiagnosticNoIssuesEmptyState: FC<DiagnosticNoIssuesEmptyStateProps> = ({
  description,
  title,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <EmptyState
      headingLevel="h4"
      icon={CheckCircleIcon}
      status="success"
      titleText={title ?? t('Nothing to do here')}
      variant="sm"
    >
      <EmptyStateBody>
        {description ?? t('No issues found. Everything is going okay.')}
      </EmptyStateBody>
    </EmptyState>
  );
};

export default DiagnosticNoIssuesEmptyState;
