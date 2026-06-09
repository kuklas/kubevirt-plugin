import React, { FC } from 'react';

import { Divider } from '@patternfly/react-core';
import { DESCHEDULER_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityInstallStatus } from '../../utils/types';

import CapabilityOperatorDeschedulerSettings from './CapabilityOperatorDeschedulerSettings';

type CapabilityOperatorSettingsSectionProps = {
  operatorName: VirtualizationFeatureOperators;
  operatorStatus: CapabilityInstallStatus;
  showDivider: boolean;
};

const CapabilityOperatorSettingsSection: FC<CapabilityOperatorSettingsSectionProps> = ({
  operatorName,
  operatorStatus,
  showDivider,
}) => {
  const isOperatorInstalled = operatorStatus === 'healthy';

  const settingsContent = (() => {
    switch (operatorName) {
      case DESCHEDULER_OPERATOR_NAME:
        return <CapabilityOperatorDeschedulerSettings isOperatorInstalled={isOperatorInstalled} />;
      default:
        return null;
    }
  })();

  if (!settingsContent) {
    return null;
  }

  return (
    <div className="virt-platform-capability-operator-settings-panel">
      {settingsContent}
      {showDivider && (
        <Divider className="virt-platform-capability-operator-settings-panel__divider" />
      )}
    </div>
  );
};

export default CapabilityOperatorSettingsSection;
