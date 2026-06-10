import React, { FC, ReactNode } from 'react';

type FeatureHealthInboxActionCellProps = {
  children: ReactNode;
};

const FeatureHealthInboxActionCell: FC<FeatureHealthInboxActionCellProps> = ({ children }) => {
  if (!children) {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  return <>{children}</>;
};

export default FeatureHealthInboxActionCell;
