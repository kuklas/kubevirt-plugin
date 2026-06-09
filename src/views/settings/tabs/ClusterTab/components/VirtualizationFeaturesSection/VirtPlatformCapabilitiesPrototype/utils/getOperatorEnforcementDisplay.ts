import { TFunction } from 'i18next';

import { CapabilityEnforcementDisplay } from './getCapabilityEnforcementDisplay';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

const getOperatorManagementText = (
  operatorStatus: CapabilityInstallStatus,
  operatorAutopilotEnabled: boolean,
  capabilityAutopilotEnabled: boolean,
  t: TFunction,
): string | undefined => {
  if (operatorStatus === 'missing' || operatorStatus === 'degraded') {
    return undefined;
  }

  if (operatorStatus === 'installing') {
    return t('Applying (0/1)');
  }

  if (capabilityAutopilotEnabled && operatorAutopilotEnabled) {
    return t('Managed (1/1)');
  }

  return t('Manual (0/1)');
};

export const getOperatorEnforcementDisplay = (
  capability: CapabilityInventoryItem,
  operatorStatus: CapabilityInstallStatus,
  operatorAutopilotEnabled: boolean,
  t: TFunction,
): CapabilityEnforcementDisplay => {
  const managementText = getOperatorManagementText(
    operatorStatus,
    operatorAutopilotEnabled,
    capability.autopilotEnabled,
    t,
  );

  if (operatorStatus === 'missing' || operatorStatus === 'degraded') {
    return {
      action: 'none',
      showHelp: false,
      state: 'unavailable',
    };
  }

  if (operatorStatus === 'installing') {
    return {
      action: 'none',
      helpText: t('Configuration is applied when installation completes.'),
      managementText,
      showHelp: false,
      state: 'pending',
    };
  }

  if (capability.autopilotEnabled && operatorAutopilotEnabled) {
    return {
      action: 'manual-control',
      helpText: t(
        'OpenShift Virtualization maintains and applies recommended settings for this operator. Custom changes in the cluster are still possible when you need them.',
      ),
      managementText,
      showHelp: true,
      state: 'enforced',
    };
  }

  return {
    action: 'resume',
    helpText: t('You manage configuration for this operator.'),
    managementText,
    showHelp: false,
    state: 'not-enforced',
  };
};
