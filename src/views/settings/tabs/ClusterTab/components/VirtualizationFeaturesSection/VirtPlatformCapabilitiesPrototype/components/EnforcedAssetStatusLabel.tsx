import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import { AutopilotAssetStatus } from '../utils/autopilotAssetTypes';
import { getEnforcedAssetStatusLabel } from '../utils/getEnforcedAssetStatusLabel';

type EnforcedAssetStatusLabelProps = {
  status: AutopilotAssetStatus;
};

const STATUS_COLORS: Record<AutopilotAssetStatus, 'green' | 'grey' | 'orange' | 'red'> = {
  ERROR: 'red',
  EXCLUDED: 'orange',
  FILTERED: 'grey',
  INCLUDED: 'green',
};

const EnforcedAssetStatusLabel: FC<EnforcedAssetStatusLabelProps> = ({ status }) => {
  const { t } = useKubevirtTranslation();

  return (
    <Label color={STATUS_COLORS[status]} isCompact>
      {getEnforcedAssetStatusLabel(status, t)}
    </Label>
  );
};

export default EnforcedAssetStatusLabel;
