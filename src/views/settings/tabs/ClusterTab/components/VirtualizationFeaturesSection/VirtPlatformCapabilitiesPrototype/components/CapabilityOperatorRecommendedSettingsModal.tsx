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
import { Table, TableVariant, Th, Thead, Tr } from '@patternfly/react-table';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getFeatureRecommendedSettingsAssets } from '../utils/getFeatureRecommendedSettingsAssets';
import { getOperatorManagedAssets } from '../utils/getOperatorManagedAssets';
import { getOperatorRecommendationRevision } from '../utils/getOperatorRecommendationRevision';
import { CapabilityInventoryItem } from '../utils/types';

import CapabilityCascadeTableColGroup from './CapabilityCascadeTableColGroup';
import OperatorRecommendedSettingsAssetRow from './OperatorRecommendedSettingsAssetRow';

export type OperatorRecommendedSettingsViewTarget = {
  capability: CapabilityInventoryItem;
  operatorLabel: string;
  operatorName: VirtualizationFeatureOperators;
};

type CapabilityOperatorRecommendedSettingsModalProps = {
  canManageAutopilot: boolean;
  isOpen: boolean;
  onClose: () => void;
  target: null | OperatorRecommendedSettingsViewTarget;
};

const CapabilityOperatorRecommendedSettingsModal: FC<
  CapabilityOperatorRecommendedSettingsModalProps
> = ({ canManageAutopilot, isOpen, onClose, target }) => {
  const { t } = useKubevirtTranslation();
  const {
    disabledAssetsById,
    disabledOperatorsById,
    ignoreOperatorRecommendation,
    setOperatorAutopilotEnabled,
  } = useVirtPlatformCapabilitiesAutopilot();

  const capability = target?.capability ?? null;
  const operatorName = target?.operatorName;
  const operatorLabel = target?.operatorLabel ?? '';
  const disabledAssets = capability ? disabledAssetsById[capability.id] ?? {} : {};
  const disabledOperators = capability ? disabledOperatorsById[capability.id] : undefined;

  const displayDisabledOperators = useMemo(() => {
    if (!disabledOperators || !operatorName) {
      return disabledOperators;
    }

    const next = { ...disabledOperators };
    delete next[operatorName];
    return next;
  }, [disabledOperators, operatorName]);

  const assets = useMemo(() => {
    if (!capability || !operatorName) {
      return [];
    }

    return getFeatureRecommendedSettingsAssets(
      getOperatorManagedAssets(capability, operatorName, disabledAssets, displayDisabledOperators),
    );
  }, [capability, disabledAssets, displayDisabledOperators, operatorName]);

  const recommendationRevision = useMemo(() => {
    if (!capability || !operatorName) {
      return '';
    }

    return getOperatorRecommendationRevision(capability.id, operatorName);
  }, [capability, operatorName]);

  const handleIgnore = useCallback(() => {
    if (!capability || !operatorName) {
      return;
    }

    ignoreOperatorRecommendation(capability.id, operatorName, recommendationRevision);
    onClose();
  }, [capability, ignoreOperatorRecommendation, onClose, operatorName, recommendationRevision]);

  const handleApply = useCallback(() => {
    if (!capability || !operatorName) {
      return;
    }

    setOperatorAutopilotEnabled(capability.id, operatorName, true);
    onClose();
  }, [capability, onClose, operatorName, setOperatorAutopilotEnabled]);

  if (!target) {
    return null;
  }

  return (
    <Modal
      aria-label={t('Recommended settings for {{operator}}', { operator: operatorLabel })}
      className="virt-platform-operator-recommended-settings-modal"
      isOpen={isOpen}
      onClose={onClose}
      variant={ModalVariant.large}
    >
      <ModalHeader
        title={t('Recommended settings for {{operator}}', { operator: operatorLabel })}
      />
      <ModalBody>
        <Content
          className="virt-platform-feature-recommended-settings-modal__intro"
          component={ContentVariants.p}
        >
          {t(
            'Review the recommended settings for this operator. Apply to switch to recommended configuration, or ignore to keep your manual configuration.',
          )}
        </Content>
        {assets.length === 0 ? (
          <Content component={ContentVariants.p}>
            {t('No recommended settings for this operator.')}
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
                <Th className="virt-platform-cascade-table__name-cell">{t('Operator')}</Th>
                <Th className="virt-platform-cascade-table__installed-cell">
                  {t('Object / Resource')}
                </Th>
              </Tr>
            </Thead>
            {assets.map((asset, index) => (
              <OperatorRecommendedSettingsAssetRow
                asset={asset}
                defaultExpanded
                key={asset.asset}
                operatorLabel={operatorLabel}
                rowIndex={index}
              />
            ))}
          </Table>
        )}
      </ModalBody>
      <ModalFooter>
        <Button onClick={onClose} variant={ButtonVariant.link}>
          {t('Close')}
        </Button>
        <Button
          isDisabled={!canManageAutopilot}
          onClick={handleIgnore}
          variant={ButtonVariant.secondary}
        >
          {t('Ignore')}
        </Button>
        <Button
          isDisabled={!canManageAutopilot}
          onClick={handleApply}
          variant={ButtonVariant.primary}
        >
          {t('Apply')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CapabilityOperatorRecommendedSettingsModal;
