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

type CapabilityAssetOptOutModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  target: AssetAutopilotOptOutTarget | null;
};

const CapabilityAssetOptOutModal: FC<CapabilityAssetOptOutModalProps> = ({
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

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader
        title={t('Opt out of autopilot for {{asset}}?', { asset: target.asset.asset })}
      />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {t('Are you sure you want to opt out? Autopilot stops managing this asset.')}
          </StackItem>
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
          {t('Opt out of autopilot')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CapabilityAssetOptOutModal;
