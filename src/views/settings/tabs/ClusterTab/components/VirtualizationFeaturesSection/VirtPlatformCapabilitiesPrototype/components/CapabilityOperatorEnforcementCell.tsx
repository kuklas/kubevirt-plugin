import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorEnforcementDisplay } from '../utils/getOperatorEnforcementDisplay';
import { resolveOperatorAutopilotEnabled } from '../utils/resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from '../utils/types';

type CapabilityOperatorEnforcementCellProps = {
  capability: CapabilityInventoryItem;
  operatorRow: CapabilityOperatorRow;
};

const CapabilityOperatorEnforcementCell: FC<CapabilityOperatorEnforcementCellProps> = ({
  capability,
  operatorRow,
}) => {
  const { t } = useKubevirtTranslation();
  const { disabledOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
    capability,
    operatorRow.operatorName,
    disabledOperators,
  );

  const display = useMemo(
    () =>
      getOperatorEnforcementDisplay(capability, operatorRow.status, operatorAutopilotEnabled, t),
    [capability, operatorAutopilotEnabled, operatorRow.status, t],
  );

  if (!display.managementText) {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  return (
    <span className="virt-platform-capability-table__management-summary">
      {display.managementText}
    </span>
  );
};

export default CapabilityOperatorEnforcementCell;
