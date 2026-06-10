import React, { FC } from 'react';

type CapabilityCascadeTableColGroupProps = {
  showManagementColumn?: boolean;
  usesSplitFeatureStatusLayout?: boolean;
};

const CapabilityCascadeTableColGroup: FC<CapabilityCascadeTableColGroupProps> = ({
  showManagementColumn = true,
  usesSplitFeatureStatusLayout = false,
}) => (
  <colgroup>
    <col className="virt-platform-cascade-col-expand" />
    <col className="virt-platform-cascade-col-name" />
    {usesSplitFeatureStatusLayout ? (
      <>
        <col className="virt-platform-cascade-col-installed-count" />
        <col className="virt-platform-cascade-col-status" />
      </>
    ) : (
      <col className="virt-platform-cascade-col-installed" />
    )}
    {showManagementColumn && <col className="virt-platform-cascade-col-management" />}
    <col className="virt-platform-cascade-col-actions" />
  </colgroup>
);

export default CapabilityCascadeTableColGroup;
