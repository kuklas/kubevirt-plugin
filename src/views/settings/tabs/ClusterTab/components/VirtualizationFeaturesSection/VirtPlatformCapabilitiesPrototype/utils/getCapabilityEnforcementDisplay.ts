import { TFunction } from 'i18next';

import { CapabilityManagedOperatorCounts } from './getCapabilityManagedOperatorCounts';
import { CapabilityInventoryItem } from './types';

const getManagementText = (
  baseLabel: 'Applying' | 'Managed' | 'Manual',
  counts: CapabilityManagedOperatorCounts | undefined,
  t: TFunction,
): string => {
  if (!counts || counts.totalCount === 0) {
    return t(baseLabel);
  }

  const interpolation = { managed: counts.managedCount, total: counts.totalCount };

  switch (baseLabel) {
    case 'Applying':
      return t('Applying ({{managed}}/{{total}})', interpolation);
    case 'Managed':
      return t('Managed ({{managed}}/{{total}})', interpolation);
    case 'Manual':
      return t('Manual ({{managed}}/{{total}})', interpolation);
  }
};

export type CapabilityEnforcementAction = 'manual-control' | 'none' | 'resume';

export type CapabilityEnforcementState = 'enforced' | 'not-enforced' | 'pending' | 'unavailable';

export type CapabilityEnforcementDisplay = {
  action: CapabilityEnforcementAction;
  helpText?: string;
  /** Plain management summary with count at the end (e.g. Managed (1/1)). */
  managementText?: string;
  showHelp: boolean;
  state: CapabilityEnforcementState;
};

export const getCapabilityEnforcementDisplay = (
  capability: CapabilityInventoryItem,
  t: TFunction,
  managedOperatorCounts?: CapabilityManagedOperatorCounts,
): CapabilityEnforcementDisplay => {
  const { autopilotEnabled, installStatus } = capability;

  if (installStatus === 'missing' || installStatus === 'degraded') {
    return {
      action: 'none',
      showHelp: false,
      state: 'unavailable',
    };
  }

  if (installStatus === 'installing') {
    return {
      action: 'none',
      helpText: t('Configuration is applied when installation completes.'),
      managementText: getManagementText('Applying', managedOperatorCounts, t),
      showHelp: false,
      state: 'pending',
    };
  }

  if (autopilotEnabled) {
    return {
      action: 'manual-control',
      helpText: t(
        'OpenShift Virtualization maintains and applies recommended settings for this capability. Custom changes in the cluster are still possible when you need them.',
      ),
      managementText: getManagementText('Managed', managedOperatorCounts, t),
      showHelp: true,
      state: 'enforced',
    };
  }

  return {
    action: 'resume',
    helpText: t('You manage configuration for this capability.'),
    managementText: getManagementText('Manual', managedOperatorCounts, t),
    showHelp: false,
    state: 'not-enforced',
  };
};

export const shouldShowCapabilityEnforcementSection = (
  capability: CapabilityInventoryItem,
): boolean => capability.installStatus === 'healthy' || capability.installStatus === 'installing';
