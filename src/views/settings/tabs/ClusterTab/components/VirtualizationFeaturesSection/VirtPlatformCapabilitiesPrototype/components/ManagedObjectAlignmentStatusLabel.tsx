import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label, Tooltip } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { getManagedObjectAlignedTooltip } from '../utils/getInventoryCapabilityTerminology';
import {
  getManagedObjectAlignmentStatusLabel,
  ManagedObjectAlignmentStatus,
} from '../utils/getManagedObjectAlignmentStatus';

type ManagedObjectAlignmentStatusLabelProps = {
  status: ManagedObjectAlignmentStatus;
};

const STATUS_COLORS: Record<ManagedObjectAlignmentStatus, 'green' | 'orange'> = {
  aligned: 'green',
  drifted: 'orange',
};

const ManagedObjectAlignmentStatusLabel: FC<ManagedObjectAlignmentStatusLabelProps> = ({
  status,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const label = getManagedObjectAlignmentStatusLabel(status, t);
  const alignedTooltip = getManagedObjectAlignedTooltip(layoutVariantId, t);
  const driftTooltip = t(
    'This setting differs from the recommendation. It may have been changed in the cluster or outside OpenShift Virtualization.',
  );

  const statusLabel = (
    <Label
      className="virt-platform-managed-object-alignment-label"
      color={STATUS_COLORS[status]}
      isCompact
    >
      {label}
    </Label>
  );

  if (status === 'aligned') {
    return <Tooltip content={alignedTooltip}>{statusLabel}</Tooltip>;
  }

  if (status === 'drifted') {
    return <Tooltip content={driftTooltip}>{statusLabel}</Tooltip>;
  }

  return statusLabel;
};

export default ManagedObjectAlignmentStatusLabel;
