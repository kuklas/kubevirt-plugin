import React, { FC, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Dropdown, DropdownItem, DropdownList, Tooltip } from '@patternfly/react-core';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorSubscription } from '../utils/getCapabilityOperatorSubscriptions';
import { getOperatorNavigationUrl } from '../utils/getOperatorNavigationUrl';
import { InventoryTableCopyVariant } from '../utils/inventoryTableCopyVariant';
import { supportsOperatorAlternativeSolution } from '../utils/operatorAlternativeSolutionConstants';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useUninstallCapabilityOperators } from '../utils/useUninstallCapabilityOperators';

import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import OperatorExpandedManagementMenuItem from './OperatorExpandedManagementMenuItem';

type CapabilityOperatorExpandedActionsMenuProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant: InventoryTableCopyVariant;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestUninstall: (target: OperatorUninstallTarget) => void;
  onSetOperatorAlternativeSolution: (enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  operatorLabel: string;
  operatorName: VirtualizationFeatureOperators;
  operatorRow: CapabilityOperatorRow;
  operatorStatus: CapabilityInventoryItem['installStatus'];
};

const CapabilityOperatorExpandedActionsMenu: FC<CapabilityOperatorExpandedActionsMenuProps> = ({
  canManageAutopilot,
  capability,
  copyVariant,
  onRequestOperatorOptOut,
  onRequestUninstall,
  onSetOperatorAlternativeSolution,
  operatorAutopilotEnabled,
  operatorLabel,
  operatorName,
  operatorRow,
  operatorStatus,
}) => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const { setOperatorAutopilotEnabled } = useVirtPlatformCapabilitiesAutopilot();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const [activeNamespace] = useActiveNamespace();
  const { operatorDetailsMap, operatorItemsMap, operatorResources } =
    useVirtualizationFeaturesContext();
  const { canUninstallOperators, canUninstallOperatorsLoaded } = useUninstallCapabilityOperators();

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

  const hasSubscription = Boolean(getOperatorSubscription(operatorName, operatorItemsMap));
  const isInstalledOperator = operatorStatus === 'healthy' || operatorStatus === 'degraded';
  const canShowUninstall = isInstalledOperator && (isLiveScenario ? hasSubscription : true);
  const isUninstallBlocked = operatorStatus === 'installing';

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

  const alternativeSolutionItem = (() => {
    if (!supportsOperatorAlternativeSolution(operatorName)) {
      return null;
    }

    if (operatorStatus !== 'missing') {
      return null;
    }

    if (!canManageAutopilot) {
      return (
        <Tooltip content={t('Insufficient permissions')} key="alternative-solution">
          <div>
            <DropdownItem isAriaDisabled>
              {operatorRow.usingAlternativeSolution
                ? t('Stop using alternative solution')
                : t('Use alternative solution')}
            </DropdownItem>
          </div>
        </Tooltip>
      );
    }

    if (operatorRow.usingAlternativeSolution) {
      return (
        <DropdownItem
          onClick={() => {
            setIsOpen(false);
            onSetOperatorAlternativeSolution(false);
          }}
          key="alternative-solution"
        >
          {t('Stop using alternative solution')}
        </DropdownItem>
      );
    }

    return (
      <DropdownItem
        onClick={() => {
          setIsOpen(false);
          onSetOperatorAlternativeSolution(true);
        }}
        key="alternative-solution"
      >
        {t('Use alternative solution')}
      </DropdownItem>
    );
  })();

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
        <DropdownItem
          onClick={() => {
            setIsOpen(false);
            navigate(viewUrl);
          }}
          key="view"
        >
          {operatorStatus === 'missing' ? t('View in catalog') : t('View operator')}
        </DropdownItem>
        <OperatorExpandedManagementMenuItem
          onRequestOperatorOptOut={() =>
            onRequestOperatorOptOut({
              capability,
              operatorLabel,
              operatorName,
            })
          }
          onResumeOperatorManagement={() =>
            setOperatorAutopilotEnabled(capability.id, operatorName, true)
          }
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          copyVariant={copyVariant}
          onCloseMenu={() => setIsOpen(false)}
          operatorAutopilotEnabled={operatorAutopilotEnabled}
          operatorStatus={operatorStatus}
        />
        {alternativeSolutionItem}
        {uninstallItem}
      </DropdownList>
    </Dropdown>
  );
};

export default CapabilityOperatorExpandedActionsMenu;
