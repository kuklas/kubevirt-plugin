import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { getCapabilityEnforcementDisplay } from '../utils/getCapabilityEnforcementDisplay';
import { CapabilityInventoryItem } from '../utils/types';
import { useCapabilityManagedOperatorCounts } from '../utils/useCapabilityManagedOperatorCounts';

import CapabilityEnforcementStatusDisplay from './CapabilityEnforcementStatusDisplay';

type CapabilityEnforcementCellProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityEnforcementCell: FC<CapabilityEnforcementCellProps> = ({ capability }) => {
  const { t } = useKubevirtTranslation();
  const managedOperatorCounts = useCapabilityManagedOperatorCounts(capability);
  const display = useMemo(
    () => getCapabilityEnforcementDisplay(capability, t, managedOperatorCounts),
    [capability, managedOperatorCounts, t],
  );

  if (capability.installStatus === 'missing') {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  return <CapabilityEnforcementStatusDisplay display={display} />;
};

export default CapabilityEnforcementCell;
