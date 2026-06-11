import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { CatalogItemHeader } from '@patternfly/react-catalog-view-extension';
import { Modal, ModalBody, ModalHeader } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import { getOperatorCatalogIconUrl } from '../utils/getOperatorCatalogIconUrl';
import { OperatorUninstallTarget } from '../utils/types';

import CapabilityOperatorExpandedActionsMenu from './CapabilityOperatorExpandedActionsMenu';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorsOnlyCatalogDrawerInstallButton from './CapabilityOperatorsOnlyCatalogDrawerInstallButton';
import CapabilityOperatorsOnlyCatalogDrawerPanel from './CapabilityOperatorsOnlyCatalogDrawerPanel';

import './virt-platform-operator-catalog-drawer.scss';

type CapabilityOperatorsOnlyCatalogDrawerProps = {
  canManageAutopilot: boolean;
  entry: CapabilityOperatorCatalogEntry | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
};

const CapabilityOperatorsOnlyCatalogDrawer: FC<CapabilityOperatorsOnlyCatalogDrawerProps> = ({
  canManageAutopilot,
  entry,
  isOpen,
  onClose,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
}) => {
  const { t } = useKubevirtTranslation();
  const { operatorItemsMap, operatorResources } = useVirtualizationFeaturesContext();
  const { setOperatorAlternativeSolution } = useVirtPlatformCapabilitiesAutopilot();

  const operatorRow = entry?.operatorRow;
  const capability = entry?.capability;

  const iconUrl = useMemo(
    () =>
      operatorRow
        ? getOperatorCatalogIconUrl(operatorRow.operatorName, operatorItemsMap, operatorResources)
        : undefined,
    [operatorItemsMap, operatorResources, operatorRow],
  );

  const providerLabel = useMemo(() => {
    if (!operatorRow) {
      return '';
    }

    const operatorItem = operatorItemsMap?.[operatorRow.operatorName]?.[0];
    const providerName =
      operatorItem?.provider ?? operatorItem?.obj?.status?.provider?.name ?? t('Red Hat');

    return t('Provided by {{provider}}', { provider: providerName });
  }, [operatorItemsMap, operatorRow, t]);

  if (!entry || !operatorRow || !capability) {
    return null;
  }

  return (
    <Modal
      aria-label={t('Operator details')}
      className="ocs-modal co-catalog-page__overlay co-catalog-page__overlay--right virt-platform-operator-catalog-drawer"
      data-test="virt-platform-catalog-operator-drawer"
      disableFocusTrap
      isOpen={isOpen}
      onClose={onClose}
    >
      <ModalHeader className="virt-platform-operator-catalog-drawer__header">
        <div className="virt-platform-operator-catalog-drawer__header-inner">
          <CatalogItemHeader
            className="co-catalog-page__overlay-header"
            iconImg={iconUrl}
            title={operatorRow.label}
            vendor={providerLabel}
          />
          <div className="virt-platform-operator-catalog-drawer__header-actions">
            <CapabilityOperatorsOnlyCatalogDrawerInstallButton entry={entry} />
            <CapabilityOperatorExpandedActionsMenu
              onSetOperatorAlternativeSolution={(enabled) =>
                setOperatorAlternativeSolution(capability.id, operatorRow.operatorName, enabled)
              }
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              copyVariant="operators-only"
              onRequestOperatorOptOut={onRequestOperatorOptOut}
              onRequestUninstall={onRequestOperatorUninstall}
              operatorAutopilotEnabled={false}
              operatorLabel={operatorRow.label}
              operatorName={operatorRow.operatorName}
              operatorRow={operatorRow}
              operatorStatus={operatorRow.status}
            />
          </div>
        </div>
      </ModalHeader>
      <ModalBody className="virt-platform-operator-catalog-drawer__body">
        <CapabilityOperatorsOnlyCatalogDrawerPanel entry={entry} />
      </ModalBody>
    </Modal>
  );
};

export default CapabilityOperatorsOnlyCatalogDrawer;
