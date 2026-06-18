import React, { FC } from 'react';
import { TFunction } from 'i18next';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { DropdownItem, Tooltip } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import {
  hidesStopManagingActions,
  usesOperatorBundleInstallChoiceManagedInventory,
} from '../utils/inventoryLayoutVariants';
import {
  InventoryTableCopyVariant,
  isOperatorsOnlyCopyVariant,
} from '../utils/inventoryTableCopyVariant';
import { CapabilityInventoryItem } from '../utils/types';

const getManagementActionLabel = (
  isEnforcementCopy: boolean,
  operatorAutopilotEnabled: boolean,
  usesConfigurationPolicyLabels: boolean,
  t: TFunction,
): string => {
  if (usesConfigurationPolicyLabels) {
    return operatorAutopilotEnabled
      ? t('Use custom configuration')
      : t('Use recommended configuration');
  }

  if (isEnforcementCopy) {
    return operatorAutopilotEnabled
      ? t('Stop managing all objects')
      : t('Use managed configuration');
  }

  return operatorAutopilotEnabled ? t('Opt out of autopilot') : t('Allow autopilot');
};

const getBlockedTooltip = (
  operatorStatus: CapabilityInventoryItem['installStatus'],
  isEnforcementCopy: boolean,
  t: TFunction,
): string => {
  if (operatorStatus === 'degraded') {
    return isEnforcementCopy
      ? t('Resolve the failed operator before changing managed configuration for this operator.')
      : t('Resolve the failed operator before changing autopilot for this operator.');
  }

  return isEnforcementCopy
    ? t(
        'Wait for the operator to finish installing before changing managed configuration for this operator.',
      )
    : t('Wait for the operator to finish installing before changing autopilot for this operator.');
};

type OperatorExpandedManagementMenuItemProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant: InventoryTableCopyVariant;
  onCloseMenu: () => void;
  onRequestOperatorOptOut: () => void;
  onResumeOperatorManagement: () => void;
  operatorAutopilotEnabled: boolean;
  operatorStatus: CapabilityInventoryItem['installStatus'];
};

const OperatorExpandedManagementMenuItem: FC<OperatorExpandedManagementMenuItemProps> = ({
  canManageAutopilot,
  capability,
  copyVariant,
  onCloseMenu,
  onRequestOperatorOptOut,
  onResumeOperatorManagement,
  operatorAutopilotEnabled,
  operatorStatus,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const isEnforcementCopy = copyVariant === 'enforcement';
  const usesConfigurationPolicyLabels =
    usesOperatorBundleInstallChoiceManagedInventory(layoutVariantId);
  const isBlocked = operatorStatus === 'installing' || operatorStatus === 'degraded';
  if (isOperatorsOnlyCopyVariant(copyVariant) || hidesStopManagingActions(layoutVariantId)) {
    return null;
  }

  if (
    !usesConfigurationPolicyLabels &&
    (!capability.autopilotEnabled || operatorStatus === 'missing')
  ) {
    return null;
  }

  if (usesConfigurationPolicyLabels && operatorStatus === 'missing') {
    return null;
  }

  const managementActionLabel = getManagementActionLabel(
    isEnforcementCopy,
    operatorAutopilotEnabled,
    usesConfigurationPolicyLabels,
    t,
  );

  if (isBlocked) {
    return (
      <Tooltip content={getBlockedTooltip(operatorStatus, isEnforcementCopy, t)} key="management">
        <div>
          <DropdownItem isAriaDisabled>{managementActionLabel}</DropdownItem>
        </div>
      </Tooltip>
    );
  }

  if (!canManageAutopilot) {
    return (
      <Tooltip content={t('Insufficient permissions')} key="management">
        <div>
          <DropdownItem isAriaDisabled>{managementActionLabel}</DropdownItem>
        </div>
      </Tooltip>
    );
  }

  if (operatorAutopilotEnabled) {
    return (
      <DropdownItem
        onClick={() => {
          onCloseMenu();
          onRequestOperatorOptOut();
        }}
        key="management"
      >
        {managementActionLabel}
      </DropdownItem>
    );
  }

  return (
    <DropdownItem
      onClick={() => {
        onCloseMenu();
        onResumeOperatorManagement();
      }}
      key="management"
    >
      {managementActionLabel}
    </DropdownItem>
  );
};

export default OperatorExpandedManagementMenuItem;
