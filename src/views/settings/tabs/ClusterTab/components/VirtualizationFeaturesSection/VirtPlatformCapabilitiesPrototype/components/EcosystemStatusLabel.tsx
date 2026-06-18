import React, { FC } from 'react';

import { Label, LabelProps, Tooltip } from '@patternfly/react-core';

import { EcosystemStatusDisplay } from '../utils/getOperatorEcosystemStatusDisplay';

const variantToLabelColor: Record<
  EcosystemStatusDisplay['variant'],
  LabelProps['color'] | undefined
> = {
  danger: 'red',
  info: 'blue',
  muted: undefined,
  success: 'green',
  warning: 'orange',
};

type EcosystemStatusLabelProps = {
  display: EcosystemStatusDisplay;
};

const EcosystemStatusLabel: FC<EcosystemStatusLabelProps> = ({ display }) => {
  if (display.variant === 'muted') {
    const mutedStatus = (
      <span className="virt-platform-capability-table__action-muted">{display.label}</span>
    );

    if (display.helpText) {
      return <Tooltip content={display.helpText}>{mutedStatus}</Tooltip>;
    }

    return mutedStatus;
  }

  const statusLabel = (
    <Label color={variantToLabelColor[display.variant]} isCompact variant="outline">
      {display.label}
    </Label>
  );

  if (display.helpText) {
    return <Tooltip content={display.helpText}>{statusLabel}</Tooltip>;
  }

  return statusLabel;
};

export default EcosystemStatusLabel;
