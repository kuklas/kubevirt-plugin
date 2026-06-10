import React, { FC } from 'react';

import { Label, Tooltip } from '@patternfly/react-core';

import { RecommendedConfigurationDisplay } from '../utils/getRecommendedConfigurationDisplay';

type RecommendedConfigurationStatusLabelProps = {
  display: RecommendedConfigurationDisplay;
};

const RecommendedConfigurationStatusLabel: FC<RecommendedConfigurationStatusLabelProps> = ({
  display,
}) => {
  if (display.kind === 'not-applicable') {
    return <span className="virt-platform-capability-table__action-muted">{display.label}</span>;
  }

  const statusLabel = (
    <Label
      className="virt-platform-recommended-configuration-label"
      color={display.color}
      isCompact
    >
      {display.label}
    </Label>
  );

  if (display.helpText) {
    return <Tooltip content={display.helpText}>{statusLabel}</Tooltip>;
  }

  return statusLabel;
};

export default RecommendedConfigurationStatusLabel;
