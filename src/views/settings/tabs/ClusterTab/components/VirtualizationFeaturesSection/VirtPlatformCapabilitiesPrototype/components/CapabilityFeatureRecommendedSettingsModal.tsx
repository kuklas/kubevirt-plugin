import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Content,
  ContentVariants,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
} from '@patternfly/react-core';
import { Table, TableVariant, Tbody, Th, Thead, Tr } from '@patternfly/react-table';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getFeatureConfigurationPolicyRollup } from '../utils/getFeatureConfigurationPolicyRollup';
import { getFeatureRecommendationRevision } from '../utils/getFeatureRecommendationRevision';
import { getFeatureRecommendedSettingsAssets } from '../utils/getFeatureRecommendedSettingsAssets';
import { getDriftedAssetsForFeature } from '../utils/getFeatureRecommendedSettingsDisplay';
import {
  getNoRecommendedSettingsForItemMessage,
  getRecommendedSettingsForItemTitle,
  getReviewRecommendedSettingsIntro,
} from '../utils/getInventoryCapabilityTerminology';
import { isPerAssetManagementEnabled } from '../utils/isPerAssetManagementEnabled';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { resolveOperatorAutopilotEnabled } from '../utils/resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCascadeTableColGroup from './CapabilityCascadeTableColGroup';
import CapabilityInventoryManagementColumnHeader from './CapabilityInventoryManagementColumnHeader';
import EnforcedAssetTableRow from './EnforcedAssetTableRow';

export type FeatureRecommendedSettingsViewTarget = {
  capability: CapabilityInventoryItem;
};

type CapabilityFeatureRecommendedSettingsModalProps = {
  canManageAutopilot: boolean;
  isOpen: boolean;
  onClose: () => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  target: FeatureRecommendedSettingsViewTarget | null;
};

const CapabilityFeatureRecommendedSettingsModal: FC<
  CapabilityFeatureRecommendedSettingsModalProps
> = ({
  canManageAutopilot,
  isOpen,
  onClose,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  target,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const {
    alignedManagedObjectsById,
    alignManagedObjects,
    clearOperatorConfigurationOverrides,
    disabledAssetsById,
    disabledOperatorsById,
    ignoreFeatureRecommendation,
    setAssetAutopilotEnabled,
    setAutopilotEnabled,
  } = useVirtPlatformCapabilitiesAutopilot();

  const capability = target?.capability ?? null;
  const disabledAssets = capability ? disabledAssetsById[capability.id] ?? {} : {};
  const disabledOperators = capability ? disabledOperatorsById[capability.id] : undefined;
  const alignedManagedObjects = capability ? alignedManagedObjectsById[capability.id] : undefined;
  const isManualConfiguration = capability
    ? getFeatureConfigurationPolicyRollup(capability, disabledOperators) === 'manual'
    : false;
  const showIgnoreRecommendation = Boolean(capability && !capability.autopilotEnabled);

  const assets = useMemo(() => {
    if (!capability) {
      return [];
    }

    return getFeatureRecommendedSettingsAssets(
      resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    );
  }, [capability, disabledAssets, disabledOperators]);

  const recommendationRevision = useMemo(() => {
    if (!capability) {
      return '';
    }

    return getFeatureRecommendationRevision(capability);
  }, [capability]);

  const handleIgnoreRecommendation = useCallback(() => {
    if (!capability) {
      return;
    }

    ignoreFeatureRecommendation(capability.id, recommendationRevision);
    onClose();
  }, [capability, ignoreFeatureRecommendation, onClose, recommendationRevision]);

  const handleUseRecommendedConfiguration = useCallback(() => {
    if (!capability) {
      return;
    }

    const driftedAssetNames = getDriftedAssetsForFeature(
      capability,
      disabledAssets,
      disabledOperators,
      alignedManagedObjects,
    ).map((asset) => asset.asset);

    setAutopilotEnabled(capability.id, true);
    clearOperatorConfigurationOverrides(capability.id);
    alignManagedObjects(capability.id, driftedAssetNames);
    onClose();
  }, [
    alignManagedObjects,
    alignedManagedObjects,
    capability,
    clearOperatorConfigurationOverrides,
    disabledAssets,
    disabledOperators,
    onClose,
    setAutopilotEnabled,
  ]);

  if (!capability) {
    return null;
  }

  return (
    <Modal
      aria-label={getRecommendedSettingsForItemTitle(layoutVariantId, t, capability.title)}
      isOpen={isOpen}
      onClose={onClose}
      variant={ModalVariant.medium}
    >
      <ModalHeader
        title={getRecommendedSettingsForItemTitle(layoutVariantId, t, capability.title)}
      />
      <ModalBody>
        {isManualConfiguration ? (
          <Content
            className="virt-platform-feature-recommended-settings-modal__intro"
            component={ContentVariants.p}
          >
            {getReviewRecommendedSettingsIntro(layoutVariantId, t)}
          </Content>
        ) : null}
        {assets.length === 0 ? (
          <Content component={ContentVariants.p}>
            {getNoRecommendedSettingsForItemMessage(layoutVariantId, t)}
          </Content>
        ) : (
          <Table
            aria-label={t('Recommended settings')}
            className="virt-platform-capability-operator-assets-panel__table"
            variant={TableVariant.compact}
          >
            <CapabilityCascadeTableColGroup />
            <Thead>
              <Tr>
                <Th className="virt-platform-cascade-table__expand-cell" />
                <Th className="virt-platform-cascade-table__name-cell">{t('Setting')}</Th>
                <Th className="virt-platform-cascade-table__management-cell">
                  <CapabilityInventoryManagementColumnHeader copyVariant="enforcement" />
                </Th>
                <Th
                  className="virt-platform-cascade-table__actions-cell"
                  screenReaderText={t('Actions')}
                />
              </Tr>
            </Thead>
            <Tbody>
              {assets.map((asset) => {
                const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
                  capability,
                  asset.operatorName,
                  disabledOperators,
                );

                return (
                  <EnforcedAssetTableRow
                    onToggleAssetAutopilot={(assetName, enabled) =>
                      setAssetAutopilotEnabled(capability.id, assetName, enabled)
                    }
                    perAssetManagementEnabled={isPerAssetManagementEnabled(
                      capability,
                      operatorAutopilotEnabled,
                    )}
                    asset={asset}
                    canManageAutopilot={canManageAutopilot}
                    capability={capability}
                    disabledAssets={disabledAssets}
                    key={asset.asset}
                    onRequestAssetOptOut={onRequestAssetOptOut}
                    onRequestViewConfiguration={onRequestViewConfiguration}
                    operatorAutopilotEnabled={operatorAutopilotEnabled}
                  />
                );
              })}
            </Tbody>
          </Table>
        )}
      </ModalBody>
      {isManualConfiguration ? (
        <ModalFooter>
          <Button onClick={onClose} variant={ButtonVariant.link}>
            {t('Close')}
          </Button>
          {showIgnoreRecommendation ? (
            <Button
              isDisabled={!canManageAutopilot}
              onClick={handleIgnoreRecommendation}
              variant={ButtonVariant.secondary}
            >
              {t('Ignore recommendation')}
            </Button>
          ) : null}
          <Button
            isDisabled={!canManageAutopilot}
            onClick={handleUseRecommendedConfiguration}
            variant={ButtonVariant.primary}
          >
            {t('Use recommended configuration')}
          </Button>
        </ModalFooter>
      ) : null}
    </Modal>
  );
};

export default CapabilityFeatureRecommendedSettingsModal;
