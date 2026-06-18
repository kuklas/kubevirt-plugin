import React, { FC, useMemo, useState } from 'react';
import { TFunction } from 'i18next';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Dropdown, DropdownItem, DropdownList, Tooltip } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { getCapabilityFeatureKebabInstallActionLabel } from '../utils/getCapabilityFeatureInstallActionLabel';
import {
  getCapabilityOperatorOverview,
  getMissingOperatorsForCapability,
} from '../utils/getCapabilityOperatorOverview';
import {
  capabilityHasInstalledOperators,
  getCapabilityOperatorSubscriptions,
} from '../utils/getCapabilityOperatorSubscriptions';
import {
  hidesStopManagingActions,
  usesOperatorBundleInstallChoiceManagedInventory,
} from '../utils/inventoryLayoutVariants';
import {
  InventoryTableCopyVariant,
  isOperatorsOnlyCopyVariant,
} from '../utils/inventoryTableCopyVariant';
import { CapabilityId, CapabilityInventoryItem } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';
import { useUninstallCapabilityOperators } from '../utils/useUninstallCapabilityOperators';

const getManagementActionLabel = (
  isEnforcementCopy: boolean,
  autopilotEnabled: boolean,
  usesConfigurationPolicyLabels: boolean,
  t: TFunction,
): string => {
  if (usesConfigurationPolicyLabels) {
    return autopilotEnabled ? t('Use custom configuration') : t('Use recommended configuration');
  }

  if (isEnforcementCopy) {
    return autopilotEnabled ? t('Stop managing all assets') : t('Use managed configuration');
  }

  return autopilotEnabled ? t('Opt out of autopilot') : t('Allow autopilot');
};

const getBlockedTooltip = (
  installStatus: CapabilityInventoryItem['installStatus'],
  isEnforcementCopy: boolean,
  t: TFunction,
): string => {
  if (installStatus === 'degraded') {
    return isEnforcementCopy
      ? t('Resolve the failed operator before changing managed configuration for this capability.')
      : t('Resolve the failed operator before changing autopilot for this capability.');
  }

  return isEnforcementCopy
    ? t(
        'Wait for operators to finish installing before changing managed configuration for this capability.',
      )
    : t('Wait for operators to finish installing before changing autopilot for this capability.');
};

type CapabilityInventoryTableRowActionsMenuProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant: InventoryTableCopyVariant;
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityInventoryTableRowActionsMenu: FC<CapabilityInventoryTableRowActionsMenuProps> = ({
  canManageAutopilot,
  capability,
  copyVariant,
  onAllowAutopilot,
  onRequestManualControl,
  onRequestOptOut,
  onRequestUninstallAll,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const isEnforcementCopy = copyVariant === 'enforcement';
  const isOperatorsOnlyCopy = isOperatorsOnlyCopyVariant(copyVariant);
  const {
    isDisconnectedPreflightComplete,
    layoutVariantId,
    requiresDisconnectedPreflight,
    scenarioId,
  } = useVirtCapabilityDemo();
  const hideStopManagingActions = hidesStopManagingActions(layoutVariantId);
  const usesConfigurationPolicyLabels =
    usesOperatorBundleInstallChoiceManagedInventory(layoutVariantId);
  const isLiveScenario = scenarioId === 'live';
  const isBundleInstallBlocked = requiresDisconnectedPreflight && !isDisconnectedPreflightComplete;
  const { alternativeOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle } =
    useInstallPlatformBundle();
  const { canUninstallOperators, canUninstallOperatorsLoaded } = useUninstallCapabilityOperators();

  const operatorOverview = useMemo(
    () =>
      getCapabilityOperatorOverview(
        capability,
        operatorDetailsMap,
        isLiveScenario,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap],
  );

  const missingOperators = useMemo(
    () =>
      getMissingOperatorsForCapability(
        capability,
        operatorDetailsMap,
        isLiveScenario,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap],
  );

  const installActionLabel = getCapabilityFeatureKebabInstallActionLabel(
    operatorOverview,
    missingOperators.length,
    t,
  );

  const isBlocked =
    capability.installStatus === 'installing' || capability.installStatus === 'degraded';
  const hasOperators = filterBundleOperatorNames(capability.operators).length > 0;

  const canUninstallAll = useMemo(() => {
    if (!hasOperators) {
      return false;
    }

    if (isLiveScenario) {
      return getCapabilityOperatorSubscriptions(capability, operatorItemsMap).length > 0;
    }

    return capabilityHasInstalledOperators(capability.installStatus);
  }, [capability, hasOperators, isLiveScenario, operatorItemsMap]);

  const blockedTooltip = getBlockedTooltip(capability.installStatus, isEnforcementCopy, t);
  const managementActionLabel = getManagementActionLabel(
    isEnforcementCopy,
    capability.autopilotEnabled,
    usesConfigurationPolicyLabels,
    t,
  );

  const managementItem = (() => {
    if (isOperatorsOnlyCopy || hideStopManagingActions || usesConfigurationPolicyLabels) {
      return null;
    }

    if (isBlocked) {
      return (
        <Tooltip content={blockedTooltip} key="management">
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

    if (isEnforcementCopy) {
      if (capability.autopilotEnabled) {
        return (
          <DropdownItem
            onClick={() => {
              setIsOpen(false);
              onRequestManualControl(capability);
            }}
            key="management"
          >
            {usesConfigurationPolicyLabels
              ? t('Use custom configuration')
              : t('Stop managing all assets')}
          </DropdownItem>
        );
      }

      return (
        <DropdownItem
          onClick={() => {
            setIsOpen(false);
            onResumeEnforcement(capability.id);
          }}
          key="management"
        >
          {usesConfigurationPolicyLabels
            ? t('Use recommended configuration')
            : t('Use managed configuration')}
        </DropdownItem>
      );
    }

    if (capability.autopilotEnabled) {
      return (
        <DropdownItem
          onClick={() => {
            setIsOpen(false);
            onRequestOptOut(capability);
          }}
          key="management"
        >
          {t('Opt out of autopilot')}
        </DropdownItem>
      );
    }

    return (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          onAllowAutopilot(capability.id);
        }}
        key="management"
      >
        {t('Allow autopilot')}
      </DropdownItem>
    );
  })();

  const installAllItem = (() => {
    if (!installActionLabel) {
      return null;
    }

    const disabledItem = (tooltip: string) => (
      <Tooltip content={tooltip} key="install-all">
        <div>
          <DropdownItem isAriaDisabled>{installActionLabel}</DropdownItem>
        </div>
      </Tooltip>
    );

    if (isBundleInstallBlocked) {
      return disabledItem(
        t(
          'Complete the catalog verification checklist before you can install recommended operators.',
        ),
      );
    }

    if (!canInstallOperatorsLoaded) {
      return disabledItem(t('Loading permissions'));
    }

    if (!canInstallOperators) {
      return disabledItem(t('Insufficient permissions'));
    }

    return (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          installBundle(buildOperatorsToInstall(missingOperators));
        }}
        key="install-all"
      >
        {installActionLabel}
      </DropdownItem>
    );
  })();

  const uninstallAllItem = (() => {
    if (!canUninstallAll) {
      return null;
    }

    const disabledItem = (tooltip: string) => (
      <Tooltip content={tooltip} key="uninstall-all">
        <div>
          <DropdownItem isAriaDisabled>{t('Uninstall all operators')}</DropdownItem>
        </div>
      </Tooltip>
    );

    if (!canUninstallOperatorsLoaded) {
      return disabledItem(t('Loading permissions'));
    }

    if (!canUninstallOperators) {
      return disabledItem(t('Insufficient permissions'));
    }

    if (capability.installStatus === 'installing') {
      return disabledItem(t('Wait for installation to finish before uninstalling operators.'));
    }

    return (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          onRequestUninstallAll(capability);
        }}
        key="uninstall-all"
      >
        {t('Uninstall all operators')}
      </DropdownItem>
    );
  })();

  if (!managementItem && !installAllItem && !uninstallAllItem) {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  return (
    <Dropdown
      toggle={KebabToggle({
        'aria-label': t('Actions for {{capability}}', { capability: capability.title }),
        isExpanded: isOpen,
        onClick: () => setIsOpen((prev) => !prev),
      })}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      popperProps={{ position: 'right' }}
    >
      <DropdownList>
        {installAllItem}
        {managementItem}
        {uninstallAllItem}
      </DropdownList>
    </Dropdown>
  );
};

export default CapabilityInventoryTableRowActionsMenu;
