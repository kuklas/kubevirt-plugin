import React, { FC } from 'react';

import { NamespaceModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import EditButton from '@kubevirt-utils/components/EditButton/EditButton';
import Loading from '@kubevirt-utils/components/Loading/Loading';
import MetadataLabels from '@kubevirt-utils/components/MetadataLabels/MetadataLabels';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { isEmpty } from '@kubevirt-utils/utils/utils';
import { Card, CardBody, CardHeader, CardTitle } from '@patternfly/react-core';

import useNamespaceLabelsActions from '../hooks/useNamespaceLabelsActions';

import NamespaceLabelsCardActions from './NamespaceLabelsCardActions';

import '../../VirtualMachinesHealthWidget/components/health-card.scss';
import './namespace-labels-card.scss';

const CARD_PREVIEW_LABEL_COUNT = 5;

type NamespaceLabelsCardProps = {
  cluster?: string;
  namespace: string;
};

const NamespaceLabelsCard: FC<NamespaceLabelsCardProps> = ({ cluster, namespace }) => {
  const { t } = useKubevirtTranslation();
  const { canEditLabels, error, labels, loaded, openEditLabelsModal, openViewLabelsModal } =
    useNamespaceLabelsActions({ cluster, namespace });

  const headerActions =
    loaded && !error
      ? {
          actions: (
            <NamespaceLabelsCardActions
              canEditLabels={canEditLabels}
              onEditClick={openEditLabelsModal}
              onViewAllClick={openViewLabelsModal}
            />
          ),
          hasNoOffset: false,
        }
      : undefined;

  const renderLabelsContent = () => {
    if (isEmpty(labels)) {
      if (canEditLabels) {
        return (
          <EditButton
            ariaLabel={t('Edit labels')}
            isInline
            onClick={openEditLabelsModal}
            testId="namespace-labels-empty-edit-labels"
          >
            {t('Edit labels')}
          </EditButton>
        );
      }

      return <span className="pf-v6-u-text-color-subtle">{t('No labels')}</span>;
    }

    return (
      <MetadataLabels
        className="namespace-labels-card__label-group"
        cluster={cluster}
        labels={labels}
        model={NamespaceModel}
        numLabels={CARD_PREVIEW_LABEL_COUNT}
        truncate
      />
    );
  };

  return (
    <Card className="namespace-labels-card health-card" data-test="namespace-labels-card" isCompact>
      <CardHeader actions={headerActions} className="health-card__header">
        <CardTitle>{t('Labels')}</CardTitle>
      </CardHeader>
      <CardBody>
        {!loaded && <Loading />}
        {loaded && error && (
          <span className="pf-v6-u-text-color-subtle">{t('Unable to load labels')}</span>
        )}
        {loaded && !error && renderLabelsContent()}
      </CardBody>
    </Card>
  );
};

export default NamespaceLabelsCard;
