import React, { FC, useMemo } from 'react';
import { useNavigate } from 'react-router';

import { NamespaceModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import EditButton from '@kubevirt-utils/components/EditButton/EditButton';
import { getSearchLabelHREF } from '@kubevirt-utils/components/Labels/utils';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { isEmpty } from '@kubevirt-utils/utils/utils';
import {
  Button,
  ButtonVariant,
  Content,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
} from '@patternfly/react-core';
import { Table, TableVariant, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

type NamespaceLabelsModalProps = {
  cluster?: string;
  isOpen: boolean;
  labels?: Record<string, string>;
  namespace: string;
  onClose: () => void;
  onEditClick?: () => void;
};

const NamespaceLabelsModal: FC<NamespaceLabelsModalProps> = ({
  cluster,
  isOpen,
  labels,
  namespace,
  onClose,
  onEditClick,
}) => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();

  const labelKeys = useMemo(
    () => Object.keys(labels || {}).sort((a, b) => a.localeCompare(b)),
    [labels],
  );

  return (
    <Modal
      aria-label={t('Namespace labels')}
      isOpen={isOpen}
      onClose={onClose}
      variant={ModalVariant.medium}
    >
      <ModalHeader description={namespace} title={t('Labels')} />
      <ModalBody>
        {isEmpty(labelKeys) ? (
          <Content>{t('No labels')}</Content>
        ) : (
          <Table aria-label={t('Labels')} variant={TableVariant.compact}>
            <Thead>
              <Tr>
                <Th width={40}>{t('Key')}</Th>
                <Th>{t('Value')}</Th>
              </Tr>
            </Thead>
            <Tbody>
              {labelKeys.map((key) => {
                const value = labels?.[key] ?? '';

                return (
                  <Tr key={key}>
                    <Td dataLabel={t('Key')}>{key}</Td>
                    <Td dataLabel={t('Value')}>
                      <Button
                        onClick={() =>
                          navigate(getSearchLabelHREF(NamespaceModel.kind, key, value, cluster))
                        }
                        isInline
                        variant={ButtonVariant.link}
                      >
                        {value || '-'}
                      </Button>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        )}
      </ModalBody>
      <ModalFooter>
        {onEditClick && (
          <EditButton isInline onClick={onEditClick} testId="namespace-labels-modal-edit-labels">
            {t('Edit labels')}
          </EditButton>
        )}
        <Button onClick={onClose}>{t('Close')}</Button>
      </ModalFooter>
    </Modal>
  );
};

export default NamespaceLabelsModal;
