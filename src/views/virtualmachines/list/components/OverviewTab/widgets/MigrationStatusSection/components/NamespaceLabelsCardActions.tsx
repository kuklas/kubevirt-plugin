import React, { FC } from 'react';

import EditButton from '@kubevirt-utils/components/EditButton/EditButton';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem } from '@patternfly/react-core';

import ViewAllLink from '../../shared/ViewAllLink';

type NamespaceLabelsCardActionsProps = {
  canEditLabels: boolean;
  onEditClick: () => void;
  onViewAllClick: () => void;
};

const NamespaceLabelsCardActions: FC<NamespaceLabelsCardActionsProps> = ({
  canEditLabels,
  onEditClick,
  onViewAllClick,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="namespace-labels-card__header-actions"
      spaceItems={{ default: 'spaceItemsSm' }}
    >
      <FlexItem>
        <ViewAllLink aria-label={t('View all labels')} onClick={onViewAllClick} />
      </FlexItem>
      {canEditLabels && (
        <FlexItem>
          <EditButton
            ariaLabel={t('Edit labels')}
            className="view-all-link"
            isInline
            onClick={onEditClick}
            testId="namespace-labels-edit-labels"
          >
            {t('Edit labels')}
          </EditButton>
        </FlexItem>
      )}
    </Flex>
  );
};

export default NamespaceLabelsCardActions;
