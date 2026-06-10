import React, { FC } from 'react';

import { Label, Tooltip } from '@patternfly/react-core';

import { RecommendationStatusDisplay } from '../utils/getRecommendationStatusDisplay';

type RecommendationStatusLabelProps = {
  display: RecommendationStatusDisplay;
};

const RecommendationStatusLabel: FC<RecommendationStatusLabelProps> = ({ display }) => {
  if (display.kind === 'not-applicable') {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  const statusLabel = (
    <Label className="virt-platform-recommendation-status-label" color={display.color} isCompact>
      {display.label}
    </Label>
  );

  if (display.helpText) {
    return <Tooltip content={display.helpText}>{statusLabel}</Tooltip>;
  }

  return statusLabel;
};

export default RecommendationStatusLabel;
