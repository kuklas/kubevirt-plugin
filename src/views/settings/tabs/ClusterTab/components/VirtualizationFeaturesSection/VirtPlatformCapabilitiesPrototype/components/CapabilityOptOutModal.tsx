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
import { CAPABILITY_ASSET_CATALOG } from '../utils/capabilityAssetCatalog';
import { CapabilityInventoryItem } from '../utils/types';

type CapabilityOptOutModalProps = {
  capability: CapabilityInventoryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const CapabilityOptOutModal: FC<CapabilityOptOutModalProps> = ({
  capability,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const { t } = useKubevirtTranslation();

  const annotationExample = useMemo(() => {
    if (!capability) {
      return '';
    }
    const primaryAsset = CAPABILITY_ASSET_CATALOG[capability.id]?.[0];
    const kind = primaryAsset?.component ?? 'Operator';
    const name = primaryAsset?.asset ?? capability.id;

    return `${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: |\n  ${formatDisabledResourceYamlEntry(
      kind,
      name,
    )}`;
  }, [capability]);

  if (!capability) {
    return null;
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={t('Opt out of autopilot for {{name}}?', { name: capability.title })} />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {t('Are you sure you want to opt out? Autopilot stops managing this feature.')}
          </StackItem>
          <StackItem>
            {t(
              'Operators stay installed. Add this on HyperConverged in openshift-cnv for {{name}}:',
              { name: capability.title },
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

export default CapabilityOptOutModal;
