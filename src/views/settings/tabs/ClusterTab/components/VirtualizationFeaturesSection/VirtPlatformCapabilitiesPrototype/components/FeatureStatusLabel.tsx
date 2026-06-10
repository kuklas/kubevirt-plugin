import React, { FC } from 'react';

import { Label, LabelProps, Tooltip } from '@patternfly/react-core';

import { FeatureHealthInboxDisplay } from '../utils/getFeatureHealthInboxDisplay';

const toneToLabelColor: Record<FeatureHealthInboxDisplay['tone'], LabelProps['color']> = {
  danger: 'red',
  default: 'blue',
  muted: 'grey',
  success: 'green',
  warning: 'orange',
};

type FeatureStatusLabelProps = {
  display: FeatureHealthInboxDisplay;
};

const FeatureStatusLabel: FC<FeatureStatusLabelProps> = ({ display }) => {
  if (display.tone === 'muted' || display.subtitle === '—') {
    const mutedStatus = (
      <span className="virt-platform-capability-table__action-muted">{display.subtitle}</span>
    );

    if (display.helpText) {
      return <Tooltip content={display.helpText}>{mutedStatus}</Tooltip>;
    }

    return mutedStatus;
  }

  const labelContent =
    display.statusCategoryLabel && display.statusDetailLabel ? (
      <span className="virt-platform-feature-status-label__content">
        <span className="virt-platform-feature-status-label__category">
          {display.statusCategoryLabel}
        </span>
        <span aria-hidden="true" className="virt-platform-feature-status-label__separator">
          {' · '}
        </span>
        <span className="virt-platform-feature-status-label__detail">
          {display.statusDetailLabel}
        </span>
      </span>
    ) : (
      display.subtitle
    );

  const statusLabel = (
    <Label
      aria-label={
        display.statusCategoryLabel && display.statusDetailLabel
          ? `${display.statusCategoryLabel}, ${display.statusDetailLabel}`
          : undefined
      }
      className="virt-platform-feature-status-label"
      color={toneToLabelColor[display.tone]}
      isCompact
    >
      {labelContent}
    </Label>
  );

  if (display.helpText) {
    return <Tooltip content={display.helpText}>{statusLabel}</Tooltip>;
  }

  return statusLabel;
};

export default FeatureStatusLabel;
