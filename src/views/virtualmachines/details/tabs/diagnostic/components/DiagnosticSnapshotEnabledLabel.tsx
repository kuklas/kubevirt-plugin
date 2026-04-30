import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

type DiagnosticSnapshotEnabledLabelProps = {
  value: boolean | undefined;
};

const DiagnosticSnapshotEnabledLabel: FC<DiagnosticSnapshotEnabledLabelProps> = ({ value }) => {
  const { t } = useKubevirtTranslation();
  if (value === true) {
    return (
      <Label color="green" isCompact variant="filled">
        {t('True')}
      </Label>
    );
  }
  return (
    <Label color="red" isCompact variant="filled">
      {t('False')}
    </Label>
  );
};

export default DiagnosticSnapshotEnabledLabel;
