import React, { FC, useMemo, useState } from 'react';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import useManagedClusterConsoleURLs from '@multicluster/hooks/useManagedClusterConsoleURLs';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Dropdown, DropdownItem, DropdownList, Tooltip } from '@patternfly/react-core';
import { ExternalLinkAltIcon } from '@patternfly/react-icons';
import {
  useIsSettingsSpokeCluster,
  useSettingsCluster,
} from '@settings/context/SettingsClusterContext';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorSubscription } from '../utils/getCapabilityOperatorSubscriptions';
import { getOperatorNavigationUrl } from '../utils/getOperatorNavigationUrl';
import { usesOperatorBundleInstallChoiceManagedInventory } from '../utils/inventoryLayoutVariants';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useUninstallCapabilityOperators } from '../utils/useUninstallCapabilityOperators';

import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityOperatorInstallChoiceActionsMenuProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestUninstall: (target: OperatorUninstallTarget) => void;
  operatorAutopilotEnabled: boolean;
  operatorLabel: string;
  operatorRow: CapabilityOperatorRow;
};

const CapabilityOperatorInstallChoiceActionsMenu: FC<
  CapabilityOperatorInstallChoiceActionsMenuProps
> = ({
  canManageAutopilot,
  capability,
  onRequestOperatorOptOut,
  onRequestUninstall,
  operatorAutopilotEnabled,
  operatorLabel,
  operatorRow,
}) => {
  const { t } = useKubevirtTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const cluster = useSettingsCluster();
  const isSpokeCluster = useIsSettingsSpokeCluster();
  const { getConsoleURL } = useManagedClusterConsoleURLs();
  const { layoutVariantId, scenarioId } = useVirtCapabilityDemo();
  const { setOperatorAutopilotEnabled } = useVirtPlatformCapabilitiesAutopilot();
  const usesConfigurationPolicyLabels =
    usesOperatorBundleInstallChoiceManagedInventory(layoutVariantId);
  const isLiveScenario = scenarioId === 'live';
  const [activeNamespace] = useActiveNamespace();
  const { operatorDetailsMap, operatorItemsMap, operatorResources } =
    useVirtualizationFeaturesContext();
  const { canUninstallOperators, canUninstallOperatorsLoaded } = useUninstallCapabilityOperators();

  const operatorName = operatorRow.operatorName;
  const operatorStatus = operatorRow.status;

  const viewUrl = useMemo(
    () =>
      getOperatorNavigationUrl(
        operatorName,
        operatorStatus,
        operatorItemsMap,
        operatorResources,
        operatorDetailsMap,
        activeNamespace,
      ),
    [
      activeNamespace,
      operatorDetailsMap,
      operatorItemsMap,
      operatorName,
      operatorResources,
      operatorStatus,
    ],
  );

  const openOperatorDetails = () => {
    const href = isSpokeCluster ? `${getConsoleURL(cluster)}${viewUrl}` : viewUrl;
    window.open(href, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  const hasSubscription = Boolean(getOperatorSubscription(operatorName, operatorItemsMap));
  const isInstalledOperator = operatorStatus === 'healthy' || operatorStatus === 'degraded';
  const canShowUninstall = isInstalledOperator && (isLiveScenario ? hasSubscription : true);
  const isUninstallBlocked = operatorStatus === 'installing';
  const isConfigurationBlocked = operatorStatus === 'installing' || operatorStatus === 'degraded';

  const configurationPolicyItem = (() => {
    if (!usesConfigurationPolicyLabels || operatorStatus === 'missing') {
      return null;
    }

    const label = operatorAutopilotEnabled
      ? t('Use custom configuration')
      : t('Use recommended configuration');

    if (isConfigurationBlocked) {
      const tooltip =
        operatorStatus === 'degraded'
          ? t('Resolve the failed operator before changing configuration for this operator.')
          : t('Wait for the operator to finish installing before changing configuration.');

      return (
        <Tooltip content={tooltip} key="configuration-policy">
          <div>
            <DropdownItem isAriaDisabled>{label}</DropdownItem>
          </div>
        </Tooltip>
      );
    }

    if (!canManageAutopilot) {
      return (
        <Tooltip content={t('Insufficient permissions')} key="configuration-policy">
          <div>
            <DropdownItem isAriaDisabled>{label}</DropdownItem>
          </div>
        </Tooltip>
      );
    }

    if (operatorAutopilotEnabled) {
      return (
        <DropdownItem
          onClick={() => {
            setIsOpen(false);
            onRequestOperatorOptOut({
              capability,
              operatorLabel,
              operatorName,
            });
          }}
          key="configuration-policy"
        >
          {label}
        </DropdownItem>
      );
    }

    return (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          setOperatorAutopilotEnabled(capability.id, operatorName, true);
        }}
        key="configuration-policy"
      >
        {label}
      </DropdownItem>
    );
  })();

  const uninstallItem = (() => {
    if (!canShowUninstall) {
      return null;
    }

    const disabledUninstallItem = (tooltip: string) => (
      <Tooltip content={tooltip} key="uninstall">
        <div>
          <DropdownItem isAriaDisabled>{t('Uninstall operator')}</DropdownItem>
        </div>
      </Tooltip>
    );

    if (!canUninstallOperatorsLoaded) {
      return disabledUninstallItem(t('Loading permissions'));
    }

    if (!canUninstallOperators) {
      return disabledUninstallItem(t('Insufficient permissions'));
    }

    if (isUninstallBlocked) {
      return disabledUninstallItem(
        t('Wait for installation to finish before uninstalling the operator.'),
      );
    }

    return (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          onRequestUninstall({ capability, operatorLabel, operatorName });
        }}
        key="uninstall"
      >
        {t('Uninstall operator')}
      </DropdownItem>
    );
  })();

  const viewDetailsLabel =
    operatorStatus === 'missing' ? t('View in catalog') : t('View operator details');

  return (
    <Dropdown
      toggle={KebabToggle({
        'aria-label': t('Actions for {{operator}}', { operator: operatorLabel }),
        isExpanded: isOpen,
        onClick: () => setIsOpen((prev) => !prev),
      })}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      popperProps={{ position: 'right' }}
    >
      <DropdownList>
        <DropdownItem icon={<ExternalLinkAltIcon />} key="view" onClick={openOperatorDetails}>
          {viewDetailsLabel}
        </DropdownItem>
        {configurationPolicyItem}
        {uninstallItem}
      </DropdownList>
    </Dropdown>
  );
};

export default CapabilityOperatorInstallChoiceActionsMenu;
