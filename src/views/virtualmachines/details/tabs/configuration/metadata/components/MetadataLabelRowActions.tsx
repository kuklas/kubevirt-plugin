import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';
import { TrashIcon } from '@patternfly/react-icons';

import '../metadata-tab.scss';

type MetadataLabelRowActionsProps = {
  canRemove?: boolean;
  labelKey: string;
  onRemove: (key: string) => void;
};

const MetadataLabelRowActions: FC<MetadataLabelRowActionsProps> = ({
  canRemove = true,
  labelKey,
  onRemove,
}) => {
  const { t } = useKubevirtTranslation();

  if (!canRemove) {
    return null;
  }

  return (
    <span className="kv-metadata-row-actions">
      <Button
        aria-label={t('Remove')}
        icon={<TrashIcon />}
        onClick={() => onRemove(labelKey)}
        variant={ButtonVariant.plain}
      />
    </span>
  );
};

export default MetadataLabelRowActions;
