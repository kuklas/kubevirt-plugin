import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Modal,
  ModalBody,
  ModalHeader,
  ModalVariant,
  Stack,
  StackItem,
} from '@patternfly/react-core';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { getAutopilotAssetConfigViewState } from '../utils/getAutopilotAssetConfigViewState';
import { CapabilityInventoryItem } from '../utils/types';

import AutopilotAssetConfigCompare from './AutopilotAssetConfigCompare';
import AutopilotAssetConfigMetadata from './AutopilotAssetConfigMetadata';

export type AssetConfigViewTarget = {
  asset: ResolvedAutopilotAsset;
  capability: CapabilityInventoryItem;
  operatorAutopilotEnabled: boolean;
};

type AutopilotAssetConfigChangesModalProps = {
  disabledAssets: Record<string, boolean>;
  isOpen: boolean;
  onClose: () => void;
  target: AssetConfigViewTarget | null;
};

const AutopilotAssetConfigChangesModal: FC<AutopilotAssetConfigChangesModalProps> = ({
  disabledAssets,
  isOpen,
  onClose,
  target,
}) => {
  const { t } = useKubevirtTranslation();

  const viewState = useMemo(() => {
    if (!target) {
      return 'unavailable';
    }
    return getAutopilotAssetConfigViewState(
      target.asset,
      target.capability.autopilotEnabled,
      target.operatorAutopilotEnabled,
      disabledAssets,
    );
  }, [disabledAssets, target]);

  if (!target) {
    return null;
  }

  return (
    <Modal
      className="virt-platform-autopilot-asset-config-modal"
      isOpen={isOpen}
      onClose={onClose}
      variant={ModalVariant.large}
    >
      <ModalHeader
        description={t(
          'Compare what is on the cluster today with the configuration Autopilot manages for this asset.',
        )}
        title={t('Autopilot-managed configuration for {{asset}}', { asset: target.asset.asset })}
      />
      <ModalBody className="virt-platform-autopilot-asset-config-modal__body">
        {isOpen && (
          <Stack hasGutter>
            <StackItem>
              <AutopilotAssetConfigMetadata asset={target.asset} />
            </StackItem>
            <StackItem>
              <AutopilotAssetConfigCompare
                asset={target.asset}
                isActive={isOpen}
                viewState={viewState}
              />
            </StackItem>
          </Stack>
        )}
      </ModalBody>
    </Modal>
  );
};

export default AutopilotAssetConfigChangesModal;
