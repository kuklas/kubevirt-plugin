import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Divider, Title } from '@patternfly/react-core';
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
  const { t } = useKubevirtTranslation();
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
      {showDivider && (
        <Divider className="virt-platform-capability-operator-settings-panel__divider" />
      )}
      <Title className="virt-platform-capability-operator-settings-panel__title" headingLevel="h4">
        {t('Additional settings')}
      </Title>
      {settingsContent}
    </div>
  );
};

export default CapabilityOperatorSettingsSection;
