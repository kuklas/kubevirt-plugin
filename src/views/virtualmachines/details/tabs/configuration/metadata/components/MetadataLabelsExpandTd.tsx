import React, { ComponentProps, FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button } from '@patternfly/react-core';
import { AngleDownIcon } from '@patternfly/react-icons';
import { css } from '@patternfly/react-styles';
import tableStyles from '@patternfly/react-styles/css/components/Table/table';
import { Td } from '@patternfly/react-table';

type ExpandToggle = NonNullable<NonNullable<ComponentProps<typeof Td>['expand']>['onToggle']>;

type MetadataLabelsExpandTdProps = {
  disabled?: boolean;
  isExpanded?: boolean;
  onToggle?: ExpandToggle;
  rowIndex: number;
};

const MetadataLabelsExpandTd: FC<MetadataLabelsExpandTdProps> = ({
  disabled = false,
  isExpanded = false,
  onToggle,
  rowIndex,
}) => {
  const { t } = useKubevirtTranslation();

  if (!disabled) {
    return (
      <Td
        expand={{
          isExpanded,
          onToggle,
          rowIndex,
        }}
      />
    );
  }

  return (
    <Td className={css(tableStyles.tableToggle)} dataLabel={t('Expand')}>
      <Button
        icon={
          <div className={css(tableStyles.tableToggleIcon)}>
            <AngleDownIcon />
          </div>
        }
        aria-label={t('No nested labels to expand')}
        isDisabled
        variant="plain"
      />
    </Td>
  );
};

export default MetadataLabelsExpandTd;
