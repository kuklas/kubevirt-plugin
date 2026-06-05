import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import { AutopilotAssetStatus } from '../utils/autopilotAssetTypes';
import { getAutopilotAssetStatusLabel } from '../utils/getAutopilotAssetStatusLabel';

type AutopilotAssetStatusLabelProps = {
  status: AutopilotAssetStatus;
};

const STATUS_COLORS: Record<AutopilotAssetStatus, 'green' | 'grey' | 'orange' | 'red'> = {
  ERROR: 'red',
  EXCLUDED: 'orange',
  FILTERED: 'grey',
  INCLUDED: 'green',
};

const AutopilotAssetStatusLabel: FC<AutopilotAssetStatusLabelProps> = ({ status }) => {
  const { t } = useKubevirtTranslation();

  return (
    <Label color={STATUS_COLORS[status]} isCompact>
      {getAutopilotAssetStatusLabel(status, t)}
    </Label>
  );
};

export default AutopilotAssetStatusLabel;
