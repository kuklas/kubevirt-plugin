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

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { getAutopilotAssetConfigViewState } from '../utils/getAutopilotAssetConfigViewState';
import { getManagedAssetDisplayLabel } from '../utils/getManagedAssetDisplayLabel';
import { usesOperatorBundleManagedObjectsPresentation } from '../utils/inventoryLayoutVariants';
import { CapabilityInventoryItem } from '../utils/types';

import AutopilotAssetConfigCompare from './AutopilotAssetConfigCompare';
import AutopilotAssetConfigMetadata from './AutopilotAssetConfigMetadata';

export type AssetConfigViewTarget = {
  asset: ResolvedAutopilotAsset;
  capability: CapabilityInventoryItem;
  operatorAutopilotEnabled: boolean;
};

type AssetConfigCopyVariant = 'autopilot' | 'enforcement';

type AutopilotAssetConfigChangesModalProps = {
  copyVariant?: AssetConfigCopyVariant;
  disabledAssets: Record<string, boolean>;
  isOpen: boolean;
  onClose: () => void;
  target: AssetConfigViewTarget | null;
};

const AutopilotAssetConfigChangesModal: FC<AutopilotAssetConfigChangesModalProps> = ({
  copyVariant = 'autopilot',
  disabledAssets,
  isOpen,
  onClose,
  target,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const usesSimplifiedRecommendationCopy =
    usesOperatorBundleManagedObjectsPresentation(layoutVariantId);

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

  const isEnforcementCopy = copyVariant === 'enforcement';
  const assetLabel = usesSimplifiedRecommendationCopy
    ? getManagedAssetDisplayLabel(target.asset.asset, t)
    : target.asset.asset;
  const modalTitle = (() => {
    if (usesSimplifiedRecommendationCopy) {
      return t('Recommended settings for {{setting}}', { setting: assetLabel });
    }

    if (isEnforcementCopy) {
      return t('Managed configuration for {{asset}}', { asset: target.asset.asset });
    }

    return t('Autopilot-managed configuration for {{asset}}', { asset: target.asset.asset });
  })();
  const modalDescription = (() => {
    if (usesSimplifiedRecommendationCopy) {
      return t(
        'Compare what is on the cluster today with the recommendation OpenShift Virtualization applies for this setting.',
      );
    }

    if (isEnforcementCopy) {
      return t(
        'Compare what is on the cluster today with the configuration OpenShift Virtualization maintains and applies for this object.',
      );
    }

    return t(
      'Compare what is on the cluster today with the configuration Autopilot manages for this asset.',
    );
  })();

  return (
    <Modal
      className="virt-platform-autopilot-asset-config-modal"
      isOpen={isOpen}
      onClose={onClose}
      variant={ModalVariant.large}
    >
      <ModalHeader description={modalDescription} title={modalTitle} />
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
