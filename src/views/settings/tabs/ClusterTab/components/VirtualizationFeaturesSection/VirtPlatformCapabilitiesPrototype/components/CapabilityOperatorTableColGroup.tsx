import React, { FC } from 'react';

type CapabilityOperatorTableColGroupProps = {
  showManagementColumn?: boolean;
};

const CapabilityOperatorTableColGroup: FC<CapabilityOperatorTableColGroupProps> = ({
  showManagementColumn = true,
}) => (
  <colgroup>
    <col className="virt-platform-operator-col-expand" />
    <col className="virt-platform-operator-col-name" />
    <col className="virt-platform-operator-col-version" />
    <col className="virt-platform-operator-col-update-plan" />
    <col className="virt-platform-operator-col-installed" />
    {showManagementColumn && <col className="virt-platform-operator-col-management" />}
    <col className="virt-platform-operator-col-lifecycle-status" />
    <col className="virt-platform-operator-col-actions" />
  </colgroup>
);

export default CapabilityOperatorTableColGroup;
