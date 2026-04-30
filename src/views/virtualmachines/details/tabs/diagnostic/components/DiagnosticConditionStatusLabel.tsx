import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import { getDiagnosticConditionSeverity } from '../utils/diagnosticConditionSeverity';
import { VirtualizationStatusCondition } from '../utils/types';

type DiagnosticConditionStatusLabelProps = {
  condition: VirtualizationStatusCondition;
};

const DiagnosticConditionStatusLabel: FC<DiagnosticConditionStatusLabelProps> = ({ condition }) => {
  const { t } = useKubevirtTranslation();
  const severity = getDiagnosticConditionSeverity(condition);

  if (condition.status === 'True' && severity === 'warning') {
    return (
      <Label color="orange" isCompact variant="filled">
        {t('Degraded')}
      </Label>
    );
  }
  if (condition.status === 'False') {
    return (
      <Label color="red" isCompact variant="filled">
        {t('Failed')}
      </Label>
    );
  }
  return (
    <Label color="green" isCompact variant="filled">
      {t('Healthy')}
    </Label>
  );
};

export default DiagnosticConditionStatusLabel;
