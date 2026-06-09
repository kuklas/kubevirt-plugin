import React, { FC, useCallback, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Skeleton, Stack, StackItem } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { filterCapabilityInventoryItems } from '../utils/filterCapabilityInventoryItems';
import {
  usesCapabilityCatalogInventory,
  usesManagedConfigurationInventory,
} from '../utils/inventoryLayoutVariants';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useCapabilityInventory } from '../utils/useCapabilityInventory';

import AutopilotAssetConfigChangesModal, {
  AssetConfigViewTarget,
} from './AutopilotAssetConfigChangesModal';
import AutopilotAttentionPanel from './AutopilotAttentionPanel';
import BundleOperatorsInstallBar from './BundleOperatorsInstallBar';
import CapabilityAssetOptOutModal, {
  AssetAutopilotOptOutTarget,
} from './CapabilityAssetOptOutModal';
import CapabilityCatalogInventory from './CapabilityCatalogInventory';
import CapabilityEnforcementInventory from './CapabilityEnforcementInventory';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import CapabilityOperatorOptOutModal, {
  OperatorAutopilotOptOutTarget,
} from './CapabilityOperatorOptOutModal';
import CapabilityOptOutModal from './CapabilityOptOutModal';
import CapabilityUninstallAllOperatorsModal from './CapabilityUninstallAllOperatorsModal';
import CapabilityUninstallOperatorModal from './CapabilityUninstallOperatorModal';
import DisconnectedCatalogPreflightChecklist from './DisconnectedCatalogPreflightChecklist';
import GlobalAutopilotOptOutModal from './GlobalAutopilotOptOutModal';

const CapabilityInventory: FC = () => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId, requiresDisconnectedPreflight } = useVirtCapabilityDemo();
  const { disabledAssetsById } = useVirtPlatformCapabilitiesAutopilot();
  const {
    canManageAutopilot,
    items,
    loaded,
    manualAutopilotOperatorCount,
    setAssetAutopilotEnabled,
    setAutopilotEnabled,
    setGlobalAutopilotEnabled,
    setOperatorAutopilotEnabled,
  } = useCapabilityInventory();
  const [isGlobalOptOutOpen, setIsGlobalOptOutOpen] = useState(false);
  const [optOutTarget, setOptOutTarget] = useState<CapabilityInventoryItem | null>(null);
  const [operatorOptOutTarget, setOperatorOptOutTarget] =
    useState<null | OperatorAutopilotOptOutTarget>(null);
  const [assetOptOutTarget, setAssetOptOutTarget] = useState<AssetAutopilotOptOutTarget | null>(
    null,
  );
  const [uninstallTarget, setUninstallTarget] = useState<null | OperatorUninstallTarget>(null);
  const [uninstallAllTarget, setUninstallAllTarget] = useState<CapabilityInventoryItem | null>(
    null,
  );
  const [configViewTarget, setConfigViewTarget] = useState<AssetConfigViewTarget | null>(null);
  const [featureSearch, setFeatureSearch] = useState('');

  const filteredItems = useMemo(
    () => filterCapabilityInventoryItems(items, featureSearch, t),
    [featureSearch, items, t],
  );

  const handleRequestOptOut = useCallback((capability: CapabilityInventoryItem) => {
    setOptOutTarget(capability);
  }, []);

  const handleRequestOperatorOptOut = useCallback((target: OperatorAutopilotOptOutTarget) => {
    setOperatorOptOutTarget(target);
  }, []);

  const handleRequestAssetOptOut = useCallback((target: AssetAutopilotOptOutTarget) => {
    setAssetOptOutTarget(target);
  }, []);

  const handleRequestOperatorUninstall = useCallback((target: OperatorUninstallTarget) => {
    setUninstallTarget(target);
  }, []);

  const handleRequestUninstallAll = useCallback((capability: CapabilityInventoryItem) => {
    setUninstallAllTarget(capability);
  }, []);

  const handleConfirmGlobalOptOut = useCallback(() => {
    setGlobalAutopilotEnabled(false);
    setIsGlobalOptOutOpen(false);
  }, [setGlobalAutopilotEnabled]);

  const handleConfirmOptOut = useCallback(() => {
    if (optOutTarget) {
      setAutopilotEnabled(optOutTarget.id, false);
      setOptOutTarget(null);
    }
  }, [optOutTarget, setAutopilotEnabled]);

  const handleConfirmOperatorOptOut = useCallback(() => {
    if (operatorOptOutTarget) {
      setOperatorAutopilotEnabled(
        operatorOptOutTarget.capability.id,
        operatorOptOutTarget.operatorName,
        false,
      );
      setOperatorOptOutTarget(null);
    }
  }, [operatorOptOutTarget, setOperatorAutopilotEnabled]);

  const handleConfirmAssetOptOut = useCallback(() => {
    if (assetOptOutTarget) {
      setAssetAutopilotEnabled(
        assetOptOutTarget.capability.id,
        assetOptOutTarget.asset.asset,
        false,
      );
      setAssetOptOutTarget(null);
    }
  }, [assetOptOutTarget, setAssetAutopilotEnabled]);

  const handleAllowAutopilot = useCallback(
    (id: CapabilityInventoryItem['id']) => {
      setAutopilotEnabled(id, true);
    },
    [setAutopilotEnabled],
  );

  if (!loaded) {
    return <Skeleton height="200px" width="100%" />;
  }

  const isCatalogLayout = usesCapabilityCatalogInventory(layoutVariantId);
  const isManagedConfigurationLayout = usesManagedConfigurationInventory(layoutVariantId);
  const usesEnforcementCopy = isCatalogLayout || isManagedConfigurationLayout;

  const inventoryContent = (() => {
    if (isCatalogLayout) {
      return (
        <CapabilityCatalogInventory
          canManageAutopilot={canManageAutopilot}
          items={filteredItems}
          onAllowAutopilot={handleAllowAutopilot}
          onRequestAssetOptOut={handleRequestAssetOptOut}
          onRequestManualControl={handleRequestOptOut}
          onRequestOperatorOptOut={handleRequestOperatorOptOut}
          onRequestOperatorUninstall={handleRequestOperatorUninstall}
          onRequestUninstallAll={handleRequestUninstallAll}
          onRequestViewConfiguration={setConfigViewTarget}
          onResumeEnforcement={handleAllowAutopilot}
        />
      );
    }

    if (isManagedConfigurationLayout) {
      return (
        <CapabilityEnforcementInventory
          canManageAutopilot={canManageAutopilot}
          inventorySearch={featureSearch}
          items={filteredItems}
          onRequestAssetOptOut={handleRequestAssetOptOut}
          onRequestManualControl={handleRequestOptOut}
          onRequestOperatorOptOut={handleRequestOperatorOptOut}
          onRequestOperatorUninstall={handleRequestOperatorUninstall}
          onRequestUninstallAll={handleRequestUninstallAll}
          onRequestViewConfiguration={setConfigViewTarget}
          onResumeEnforcement={handleAllowAutopilot}
        />
      );
    }

    return (
      <Stack hasGutter>
        <StackItem>
          <AutopilotAttentionPanel items={items} />
        </StackItem>
        <StackItem>
          <CapabilityInventoryTable
            canManageAutopilot={canManageAutopilot}
            inventorySearch={featureSearch}
            items={filteredItems}
            onAllowAutopilot={handleAllowAutopilot}
            onRequestAssetOptOut={handleRequestAssetOptOut}
            onRequestOperatorOptOut={handleRequestOperatorOptOut}
            onRequestOperatorUninstall={handleRequestOperatorUninstall}
            onRequestOptOut={handleRequestOptOut}
            onRequestUninstallAll={handleRequestUninstallAll}
          />
        </StackItem>
      </Stack>
    );
  })();

  return (
    <>
      <Stack hasGutter>
        {requiresDisconnectedPreflight && (
          <StackItem>
            <DisconnectedCatalogPreflightChecklist />
          </StackItem>
        )}
        <StackItem>
          <BundleOperatorsInstallBar
            canManageAutopilot={canManageAutopilot}
            featureSearch={featureSearch}
            installButtonLabel={usesEnforcementCopy ? t('Install all missing') : undefined}
            items={items}
            manualAutopilotOperatorCount={manualAutopilotOperatorCount}
            onFeatureSearchChange={setFeatureSearch}
            onRequestGlobalOptOut={() => setIsGlobalOptOutOpen(true)}
            showGlobalAutopilotControl={!usesEnforcementCopy}
          />
        </StackItem>
        <StackItem>{inventoryContent}</StackItem>
      </Stack>
      {!usesEnforcementCopy && (
        <GlobalAutopilotOptOutModal
          isOpen={isGlobalOptOutOpen}
          onClose={() => setIsGlobalOptOutOpen(false)}
          onConfirm={handleConfirmGlobalOptOut}
        />
      )}
      <CapabilityOptOutModal
        capability={optOutTarget}
        copyVariant={usesEnforcementCopy ? 'manual-control' : 'autopilot'}
        isOpen={optOutTarget !== null}
        onClose={() => setOptOutTarget(null)}
        onConfirm={handleConfirmOptOut}
      />
      <CapabilityUninstallAllOperatorsModal
        capability={uninstallAllTarget}
        isOpen={uninstallAllTarget !== null}
        onClose={() => setUninstallAllTarget(null)}
      />
      {usesEnforcementCopy && (
        <AutopilotAssetConfigChangesModal
          disabledAssets={
            configViewTarget ? disabledAssetsById[configViewTarget.capability.id] ?? {} : {}
          }
          copyVariant="enforcement"
          isOpen={configViewTarget !== null}
          onClose={() => setConfigViewTarget(null)}
          target={configViewTarget}
        />
      )}
      {usesEnforcementCopy ? (
        <>
          <CapabilityOperatorOptOutModal
            copyVariant="enforcement"
            isOpen={operatorOptOutTarget !== null}
            onClose={() => setOperatorOptOutTarget(null)}
            onConfirm={handleConfirmOperatorOptOut}
            target={operatorOptOutTarget}
          />
          <CapabilityAssetOptOutModal
            copyVariant="enforcement"
            isOpen={assetOptOutTarget !== null}
            onClose={() => setAssetOptOutTarget(null)}
            onConfirm={handleConfirmAssetOptOut}
            target={assetOptOutTarget}
          />
          <CapabilityUninstallOperatorModal
            isOpen={uninstallTarget !== null}
            onClose={() => setUninstallTarget(null)}
            target={uninstallTarget}
          />
        </>
      ) : (
        <>
          <CapabilityOperatorOptOutModal
            isOpen={operatorOptOutTarget !== null}
            onClose={() => setOperatorOptOutTarget(null)}
            onConfirm={handleConfirmOperatorOptOut}
            target={operatorOptOutTarget}
          />
          <CapabilityAssetOptOutModal
            isOpen={assetOptOutTarget !== null}
            onClose={() => setAssetOptOutTarget(null)}
            onConfirm={handleConfirmAssetOptOut}
            target={assetOptOutTarget}
          />
          <CapabilityUninstallOperatorModal
            isOpen={uninstallTarget !== null}
            onClose={() => setUninstallTarget(null)}
            target={uninstallTarget}
          />
        </>
      )}
    </>
  );
};

export default CapabilityInventory;
