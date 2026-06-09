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
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import {
  AUTOPILOT_DISABLED_RESOURCES_ANNOTATION,
  formatDisabledResourceYamlEntry,
} from '../utils/autopilotAnnotationConstants';
import { CAPABILITY_ASSET_CATALOG } from '../utils/capabilityAssetCatalog';
import { CapabilityInventoryItem } from '../utils/types';

export type OperatorAutopilotOptOutTarget = {
  capability: CapabilityInventoryItem;
  operatorLabel: string;
  operatorName: VirtualizationFeatureOperators;
};

type CapabilityOperatorOptOutCopyVariant = 'autopilot' | 'enforcement';

type CapabilityOperatorOptOutModalProps = {
  copyVariant?: CapabilityOperatorOptOutCopyVariant;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  target: null | OperatorAutopilotOptOutTarget;
};

const CapabilityOperatorOptOutModal: FC<CapabilityOperatorOptOutModalProps> = ({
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
    const primaryAsset = CAPABILITY_ASSET_CATALOG[target.capability.id]?.find(
      (entry) => entry.operatorName === target.operatorName,
    );
    const kind = primaryAsset?.component ?? 'Operator';
    const name = primaryAsset?.asset ?? target.operatorName;

    return `${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: |\n  ${formatDisabledResourceYamlEntry(
      kind,
      name,
    )}`;
  }, [target]);

  if (!target) {
    return null;
  }

  const isEnforcementCopy = copyVariant === 'enforcement';
  const modalTitle = isEnforcementCopy
    ? t('Stop managing all objects for {{operator}}?', { operator: target.operatorLabel })
    : t('Opt out of autopilot for {{operator}}?', { operator: target.operatorLabel });
  const modalLead = isEnforcementCopy
    ? t(
        'OpenShift Virtualization will stop maintaining and applying recommended configuration for all objects managed by this operator.',
      )
    : t('Are you sure you want to opt out? Autopilot stops managing this operator.');
  const confirmLabel = isEnforcementCopy
    ? t('Stop managing all objects')
    : t('Opt out of autopilot');

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={modalTitle} />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>{modalLead}</StackItem>
          <StackItem>
            {isEnforcementCopy
              ? t('The operator stays installed. Add this on HyperConverged in openshift-cnv:')
              : t(
                  'The operator stays installed. Add this on HyperConverged in openshift-cnv for {{feature}}:',
                  { feature: target.capability.title },
                )}
          </StackItem>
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

export default CapabilityOperatorOptOutModal;
