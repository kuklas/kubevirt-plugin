import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';
import { TrashIcon } from '@patternfly/react-icons';

type MetadataAnnotationRowActionsProps = {
  annotationKey: string;
  onRemove: (key: string) => void;
};

const MetadataAnnotationRowActions: FC<MetadataAnnotationRowActionsProps> = ({
  annotationKey,
  onRemove,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Button
      aria-label={t('Remove')}
      icon={<TrashIcon />}
      onClick={() => onRemove(annotationKey)}
      variant={ButtonVariant.plain}
    />
  );
};

export default MetadataAnnotationRowActions;
