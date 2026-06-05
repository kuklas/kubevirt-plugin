import React, { FC, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { getName } from '@kubevirt-utils/resources/shared';
import {
  Button,
  ButtonVariant,
  List,
  ListItem,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Stack,
  StackItem,
} from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { getOperatorSubscription } from '../utils/getCapabilityOperatorSubscriptions';
import { OperatorUninstallTarget } from '../utils/types';
import { useUninstallCapabilityOperators } from '../utils/useUninstallCapabilityOperators';

type CapabilityUninstallOperatorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  target: null | OperatorUninstallTarget;
};

const CapabilityUninstallOperatorModal: FC<CapabilityUninstallOperatorModalProps> = ({
  isOpen,
  onClose,
  target,
}) => {
  const { t } = useKubevirtTranslation();
  const { operatorItemsMap } = useVirtualizationFeaturesContext();
  const { uninstallCapabilityOperators } = useUninstallCapabilityOperators();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subscription = useMemo(
    () => (target ? getOperatorSubscription(target.operatorName, operatorItemsMap) : undefined),
    [operatorItemsMap, target],
  );

  if (!target) {
    return null;
  }

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await uninstallCapabilityOperators(target.capability, target.operatorName);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={t('Uninstall {{operator}}?', { operator: target.operatorLabel })} />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {t(
              'This removes the operator subscription from the cluster. Managed resources may remain until you clean them up in Installed Operators.',
            )}
          </StackItem>
          <StackItem>
            <List isPlain>
              <ListItem>{target.operatorLabel}</ListItem>
            </List>
          </StackItem>
          {subscription && (
            <StackItem>
              <List isPlain>
                <ListItem>
                  {subscription.metadata?.namespace}/{getName(subscription)}
                </ListItem>
              </List>
            </StackItem>
          )}
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button isDisabled={isSubmitting} onClick={onClose} variant={ButtonVariant.link}>
          {t('Cancel')}
        </Button>
        <Button isLoading={isSubmitting} onClick={handleConfirm} variant={ButtonVariant.danger}>
          {t('Uninstall operator')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CapabilityUninstallOperatorModal;
