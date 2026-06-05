import React, { FC, useCallback, useState } from 'react';

import { Skeleton, Stack, StackItem } from '@patternfly/react-core';

import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useCapabilityInventory } from '../utils/useCapabilityInventory';

import AutopilotAttentionPanel from './AutopilotAttentionPanel';
import BundleOperatorsInstallBar from './BundleOperatorsInstallBar';
import CapabilityAssetOptOutModal, {
  AssetAutopilotOptOutTarget,
} from './CapabilityAssetOptOutModal';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import CapabilityOperatorOptOutModal, {
  OperatorAutopilotOptOutTarget,
} from './CapabilityOperatorOptOutModal';
import CapabilityOptOutModal from './CapabilityOptOutModal';
import CapabilityUninstallOperatorModal from './CapabilityUninstallOperatorModal';
import GlobalAutopilotOptOutModal from './GlobalAutopilotOptOutModal';

const CapabilityInventory: FC = () => {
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

  return (
    <Stack hasGutter>
      <StackItem>
        <AutopilotAttentionPanel items={items} />
      </StackItem>
      <StackItem>
        <BundleOperatorsInstallBar
          canManageAutopilot={canManageAutopilot}
          items={items}
          manualAutopilotOperatorCount={manualAutopilotOperatorCount}
          onRequestGlobalOptOut={() => setIsGlobalOptOutOpen(true)}
        />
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
        />
      </StackItem>
      <GlobalAutopilotOptOutModal
        isOpen={isGlobalOptOutOpen}
        onClose={() => setIsGlobalOptOutOpen(false)}
        onConfirm={handleConfirmGlobalOptOut}
      />
      <CapabilityOptOutModal
        capability={optOutTarget}
        isOpen={optOutTarget !== null}
        onClose={() => setOptOutTarget(null)}
        onConfirm={handleConfirmOptOut}
      />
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
    </Stack>
  );
};

export default CapabilityInventory;
