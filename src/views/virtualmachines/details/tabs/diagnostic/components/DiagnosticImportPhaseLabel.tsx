import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

type DiagnosticImportPhaseLabelProps = {
  phase: string;
};

const DiagnosticImportPhaseLabel: FC<DiagnosticImportPhaseLabelProps> = ({ phase }) => {
  const { t } = useKubevirtTranslation();
  const p = phase?.toLowerCase() ?? '';
  if (p === 'succeeded' || p === 'complete') {
    return (
      <Label color="green" isCompact variant="filled">
        {phase || t('Unknown')}
      </Label>
    );
  }
  if (p === 'failed' || p === 'unknown') {
    return (
      <Label color="red" isCompact variant="filled">
        {phase || t('Unknown')}
      </Label>
    );
  }
  return (
    <Label color="grey" isCompact variant="filled">
      {phase || t('Unknown')}
    </Label>
  );
};

export default DiagnosticImportPhaseLabel;
