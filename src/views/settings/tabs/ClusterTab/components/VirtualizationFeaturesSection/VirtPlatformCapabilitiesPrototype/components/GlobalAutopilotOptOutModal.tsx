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
  AUTOPILOT_OPT_OUT_ANNOTATION,
  AUTOPILOT_OPT_OUT_ANNOTATION_VALUE,
} from '../utils/autopilotAnnotationConstants';

type GlobalAutopilotOptOutModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const GlobalAutopilotOptOutModal: FC<GlobalAutopilotOptOutModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const { t } = useKubevirtTranslation();

  const annotationExample = useMemo(
    () => `spec:\n  ${AUTOPILOT_OPT_OUT_ANNOTATION}: ${AUTOPILOT_OPT_OUT_ANNOTATION_VALUE}`,
    [],
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={t('Opt out of cluster autopilot?')} />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {t(
              'Are you sure you want to opt out? Autopilot stops managing platform capabilities cluster-wide. You can still manage features individually.',
            )}
          </StackItem>
          <StackItem>
            {t('Operators stay installed. Add this on HyperConverged in openshift-cnv:')}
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

export default GlobalAutopilotOptOutModal;
