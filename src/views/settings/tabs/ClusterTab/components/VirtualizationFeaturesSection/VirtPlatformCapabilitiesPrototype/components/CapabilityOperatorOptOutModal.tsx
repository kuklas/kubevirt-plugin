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

type CapabilityOperatorOptOutModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  target: null | OperatorAutopilotOptOutTarget;
};

const CapabilityOperatorOptOutModal: FC<CapabilityOperatorOptOutModalProps> = ({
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

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader
        title={t('Opt out of autopilot for {{operator}}?', { operator: target.operatorLabel })}
      />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {t('Are you sure you want to opt out? Autopilot stops managing this operator.')}
          </StackItem>
          <StackItem>
            {t(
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
          {t('Opt out of autopilot')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CapabilityOperatorOptOutModal;
