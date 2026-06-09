import React, { FC, useCallback, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Skeleton, Stack, StackItem } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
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
import CapabilityEnforcementInventory from './CapabilityEnforcementInventory';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import CapabilityOperatorOptOutModal, {
  OperatorAutopilotOptOutTarget,
} from './CapabilityOperatorOptOutModal';
import CapabilityOptOutModal from './CapabilityOptOutModal';
import CapabilityUninstallAllOperatorsModal from './CapabilityUninstallAllOperatorsModal';
import CapabilityUninstallOperatorModal from './CapabilityUninstallOperatorModal';
import GlobalAutopilotOptOutModal from './GlobalAutopilotOptOutModal';

const CapabilityInventory: FC = () => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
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

  const isCardLayout = layoutVariantId === 'capability-cards';

  return (
    <>
      <Stack hasGutter>
        <StackItem>
          <BundleOperatorsInstallBar
            canManageAutopilot={canManageAutopilot}
            installButtonLabel={isCardLayout ? t('Install all missing') : undefined}
            items={items}
            manualAutopilotOperatorCount={manualAutopilotOperatorCount}
            onRequestGlobalOptOut={() => setIsGlobalOptOutOpen(true)}
            showGlobalAutopilotControl={!isCardLayout}
          />
        </StackItem>
        <StackItem>
          {isCardLayout ? (
            <CapabilityEnforcementInventory
              canManageAutopilot={canManageAutopilot}
              items={items}
              onRequestAssetOptOut={handleRequestAssetOptOut}
              onRequestManualControl={handleRequestOptOut}
              onRequestOperatorUninstall={handleRequestOperatorUninstall}
              onRequestUninstallAll={handleRequestUninstallAll}
              onRequestViewConfiguration={setConfigViewTarget}
              onResumeEnforcement={handleAllowAutopilot}
            />
          ) : (
            <Stack hasGutter>
              <StackItem>
                <AutopilotAttentionPanel items={items} />
              </StackItem>
              <StackItem>
                <CapabilityInventoryTable
                  canManageAutopilot={canManageAutopilot}
                  items={items}
                  onAllowAutopilot={handleAllowAutopilot}
                  onRequestAssetOptOut={handleRequestAssetOptOut}
                  onRequestOperatorOptOut={handleRequestOperatorOptOut}
                  onRequestOperatorUninstall={handleRequestOperatorUninstall}
                  onRequestOptOut={handleRequestOptOut}
                  onRequestUninstallAll={handleRequestUninstallAll}
                />
              </StackItem>
            </Stack>
          )}
        </StackItem>
      </Stack>
      {!isCardLayout && (
        <GlobalAutopilotOptOutModal
          isOpen={isGlobalOptOutOpen}
          onClose={() => setIsGlobalOptOutOpen(false)}
          onConfirm={handleConfirmGlobalOptOut}
        />
      )}
      <CapabilityOptOutModal
        capability={optOutTarget}
        copyVariant={isCardLayout ? 'manual-control' : 'autopilot'}
        isOpen={optOutTarget !== null}
        onClose={() => setOptOutTarget(null)}
        onConfirm={handleConfirmOptOut}
      />
      <CapabilityUninstallAllOperatorsModal
        capability={uninstallAllTarget}
        isOpen={uninstallAllTarget !== null}
        onClose={() => setUninstallAllTarget(null)}
      />
      {isCardLayout && (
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
      {isCardLayout ? (
        <>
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
