import React, { FC } from 'react';

import { FeatureHealthInboxDisplay } from '../utils/getFeatureHealthInboxDisplay';

const toneClassName: Record<FeatureHealthInboxDisplay['tone'], string> = {
  danger: 'virt-platform-feature-health-inbox__status--danger',
  default: 'virt-platform-feature-health-inbox__status--default',
  muted: 'virt-platform-feature-health-inbox__status--muted',
  success: 'virt-platform-feature-health-inbox__status--success',
  warning: 'virt-platform-feature-health-inbox__status--warning',
};

type FeatureHealthInboxStatusCellProps = {
  display: FeatureHealthInboxDisplay;
};

const FeatureHealthInboxStatusCell: FC<FeatureHealthInboxStatusCellProps> = ({ display }) => (
  <span className={`virt-platform-feature-health-inbox__status ${toneClassName[display.tone]}`}>
    {display.subtitle}
  </span>
);

export default FeatureHealthInboxStatusCell;
