import React, { FC } from 'react';

import { InstallStatusLabelDisplay } from '../utils/getInstallStatusLabelDisplay';

type CapabilityInstallStatusTextProps = {
  display: InstallStatusLabelDisplay;
};

const CapabilityInstallStatusText: FC<CapabilityInstallStatusTextProps> = ({ display }) => (
  <span>{display.text}</span>
);

export default CapabilityInstallStatusText;
