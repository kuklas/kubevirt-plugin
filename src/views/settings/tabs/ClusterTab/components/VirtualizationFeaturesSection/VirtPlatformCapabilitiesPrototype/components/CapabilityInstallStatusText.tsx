import React, { FC } from 'react';

type CapabilityInstallStatusTextProps = {
  display: { text: string };
};

const CapabilityInstallStatusText: FC<CapabilityInstallStatusTextProps> = ({ display }) => (
  <span>{display.text}</span>
);

export default CapabilityInstallStatusText;
