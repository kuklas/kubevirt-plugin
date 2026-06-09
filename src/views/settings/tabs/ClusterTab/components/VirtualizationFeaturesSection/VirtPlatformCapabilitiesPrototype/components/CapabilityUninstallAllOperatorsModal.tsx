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

import { getCapabilityOperatorSubscriptions } from '../utils/getCapabilityOperatorSubscriptions';
import { CapabilityInventoryItem } from '../utils/types';
import { useUninstallCapabilityOperators } from '../utils/useUninstallCapabilityOperators';

type CapabilityUninstallAllOperatorsModalProps = {
  capability: CapabilityInventoryItem | null;
  isOpen: boolean;
  onClose: () => void;
};

const CapabilityUninstallAllOperatorsModal: FC<CapabilityUninstallAllOperatorsModalProps> = ({
  capability,
  isOpen,
  onClose,
}) => {
  const { t } = useKubevirtTranslation();
  const { operatorItemsMap } = useVirtualizationFeaturesContext();
  const { uninstallCapabilityOperators } = useUninstallCapabilityOperators();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subscriptions = useMemo(
    () => (capability ? getCapabilityOperatorSubscriptions(capability, operatorItemsMap) : []),
    [capability, operatorItemsMap],
  );

  if (!capability) {
    return null;
  }

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await uninstallCapabilityOperators(capability);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader
        title={t('Uninstall all operators for {{capability}}?', { capability: capability.title })}
      />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {t(
              'This removes operator subscriptions from the cluster. Managed resources may remain until you clean them up in Installed Operators.',
            )}
          </StackItem>
          {subscriptions.length > 0 && (
            <StackItem>
              <List isPlain>
                {subscriptions.map((subscription) => (
                  <ListItem key={`${subscription.metadata?.namespace}/${getName(subscription)}`}>
                    {subscription.metadata?.namespace}/{getName(subscription)}
                  </ListItem>
                ))}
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
          {t('Uninstall all operators')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CapabilityUninstallAllOperatorsModal;
