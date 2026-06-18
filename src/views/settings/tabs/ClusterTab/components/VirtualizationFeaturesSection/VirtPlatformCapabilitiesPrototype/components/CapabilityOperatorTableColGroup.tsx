import React, { FC } from 'react';

type CapabilityOperatorTableColGroupProps = {
  installChoicePicker?: boolean;
  showManagementColumn?: boolean;
  showSelectionColumn?: boolean;
};

const CapabilityOperatorTableColGroup: FC<CapabilityOperatorTableColGroupProps> = ({
  installChoicePicker = false,
  showManagementColumn = true,
  showSelectionColumn = false,
}) => {
  if (installChoicePicker) {
    return (
      <colgroup>
        <col className="virt-platform-operator-col-expand" />
        {showSelectionColumn && <col className="virt-platform-operator-col-selection" />}
        <col className="virt-platform-operator-col-name" />
        <col className="virt-platform-operator-col-status" />
        <col className="virt-platform-operator-col-configuration" />
        <col className="virt-platform-operator-col-actions" />
      </colgroup>
    );
  }

  return (
    <colgroup>
      <col className="virt-platform-operator-col-expand" />
      {showSelectionColumn && <col className="virt-platform-operator-col-selection" />}
      <col className="virt-platform-operator-col-name" />
      <col className="virt-platform-operator-col-version" />
      <col className="virt-platform-operator-col-update-plan" />
      <col className="virt-platform-operator-col-installed" />
      {showManagementColumn && <col className="virt-platform-operator-col-management" />}
      <col className="virt-platform-operator-col-lifecycle-status" />
      <col className="virt-platform-operator-col-actions" />
    </colgroup>
  );
};

export default CapabilityOperatorTableColGroup;
