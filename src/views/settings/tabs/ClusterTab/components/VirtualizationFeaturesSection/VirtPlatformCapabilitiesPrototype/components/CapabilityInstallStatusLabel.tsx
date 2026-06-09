import React, { FC } from 'react';

import { Label } from '@patternfly/react-core';

import { InstallStatusLabelDisplay } from '../utils/getInstallStatusLabelDisplay';

type CapabilityInstallStatusLabelProps = {
  display: InstallStatusLabelDisplay;
};

const CapabilityInstallStatusLabel: FC<CapabilityInstallStatusLabelProps> = ({ display }) => (
  <Label color={display.color} isCompact>
    {display.text}
  </Label>
);

export default CapabilityInstallStatusLabel;
