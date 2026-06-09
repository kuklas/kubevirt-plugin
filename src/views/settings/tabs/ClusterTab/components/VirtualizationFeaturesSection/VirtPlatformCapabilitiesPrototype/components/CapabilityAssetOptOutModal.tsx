import React, { FC, useMemo } from 'react';

import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  CodeBlock,
  CodeBlockCode,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Stack,
  StackItem,
} from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';

import {
  AUTOPILOT_DISABLED_RESOURCES_ANNOTATION,
  formatDisabledResourceYamlEntry,
} from '../utils/autopilotAnnotationConstants';
import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { CapabilityInventoryItem } from '../utils/types';

export type AssetAutopilotOptOutTarget = {
  asset: ResolvedAutopilotAsset;
  capability: CapabilityInventoryItem;
};

type CapabilityAssetOptOutCopyVariant = 'autopilot' | 'enforcement';

type CapabilityAssetOptOutModalProps = {
  copyVariant?: CapabilityAssetOptOutCopyVariant;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  target: AssetAutopilotOptOutTarget | null;
};

const CapabilityAssetOptOutModal: FC<CapabilityAssetOptOutModalProps> = ({
  copyVariant = 'autopilot',
  isOpen,
  onClose,
  onConfirm,
  target,
}) => {
  const { t } = useKubevirtTranslation();

  const annotationExample = useMemo(() => {
    if (!target) {
      return '';
    }
    return `${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: |\n  ${formatDisabledResourceYamlEntry(
      target.asset.component,
      target.asset.asset,
    )}`;
  }, [target]);

  if (!target) {
    return null;
  }

  const isEnforcementCopy = copyVariant === 'enforcement';
  const modalTitle = isEnforcementCopy
    ? t('Stop managing {{asset}}?', { asset: target.asset.asset })
    : t('Opt out of autopilot for {{asset}}?', { asset: target.asset.asset });
  const modalLead = isEnforcementCopy
    ? t(
        'OpenShift Virtualization will stop maintaining and applying recommended configuration for this object.',
      )
    : t('Are you sure you want to opt out? Autopilot stops managing this asset.');
  const confirmLabel = isEnforcementCopy ? t('Stop managing') : t('Opt out of autopilot');

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={modalTitle} />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>{modalLead}</StackItem>
          <StackItem>{t('Add this on HyperConverged in openshift-cnv:')}</StackItem>
          <StackItem>
            <CodeBlock>
              <CodeBlockCode>{annotationExample}</CodeBlockCode>
            </CodeBlock>
          </StackItem>
          <StackItem>
            <SettingsLink
              forceExternal
              showExternalIcon
              to={documentationURL.VIRT_AUTOPILOT_MANAGING}
            >
              {t('Learn more')}
            </SettingsLink>
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button onClick={onClose} variant={ButtonVariant.link}>
          {t('Cancel')}
        </Button>
        <Button onClick={onConfirm} variant={ButtonVariant.primary}>
          {confirmLabel}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CapabilityAssetOptOutModal;
