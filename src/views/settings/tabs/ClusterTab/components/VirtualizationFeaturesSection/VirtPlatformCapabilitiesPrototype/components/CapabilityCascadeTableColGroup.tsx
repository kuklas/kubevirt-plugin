import React, { FC } from 'react';

import { FeatureStatusColumnVariant } from '../utils/inventoryTableCopyVariant';

type CapabilityCascadeTableColGroupProps = {
  featureStatusColumnVariant?: FeatureStatusColumnVariant | null;
  showManagementColumn?: boolean;
  showSelectionColumn?: boolean;
  showsFeatureInstalledColumn?: boolean;
};

const CapabilityCascadeTableColGroup: FC<CapabilityCascadeTableColGroupProps> = ({
  featureStatusColumnVariant = null,
  showManagementColumn = true,
  showSelectionColumn = false,
  showsFeatureInstalledColumn = false,
}) => {
  const renderStatusColumns = () => {
    if (featureStatusColumnVariant === 'status-and-configuration') {
      return (
        <>
          <col className="virt-platform-cascade-col-status" />
          <col className="virt-platform-cascade-col-configuration" />
        </>
      );
    }

    if (showsFeatureInstalledColumn) {
      return (
        <>
          <col className="virt-platform-cascade-col-installed-count" />
          <col className="virt-platform-cascade-col-status" />
        </>
      );
    }

    return <col className="virt-platform-cascade-col-installed" />;
  };

  return (
    <colgroup>
      <col className="virt-platform-cascade-col-expand" />
      {showSelectionColumn && <col className="virt-platform-cascade-col-selection" />}
      <col className="virt-platform-cascade-col-name" />
      {renderStatusColumns()}
      {showManagementColumn && <col className="virt-platform-cascade-col-management" />}
      <col className="virt-platform-cascade-col-actions" />
    </colgroup>
  );
};

export default CapabilityCascadeTableColGroup;
