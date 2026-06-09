import React, { FC } from 'react';

import { CapabilityEnforcementDisplay } from '../utils/getCapabilityEnforcementDisplay';

type CapabilityEnforcementStatusDisplayProps = {
  display: CapabilityEnforcementDisplay;
};

const CapabilityEnforcementStatusDisplay: FC<CapabilityEnforcementStatusDisplayProps> = ({
  display,
}) => {
  if (!display.managementText) {
    return null;
  }

  return (
    <span className="virt-platform-capability-table__management-summary">
      {display.managementText}
    </span>
  );
};

export default CapabilityEnforcementStatusDisplay;
