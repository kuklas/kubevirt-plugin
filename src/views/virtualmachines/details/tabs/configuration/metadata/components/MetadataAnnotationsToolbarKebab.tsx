import React, { FC, useState } from 'react';

import KebabToggle from '@kubevirt-utils/components/toggles/KebabToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { getContentScrollableElement } from '@kubevirt-utils/utils/utils';
import { Dropdown, DropdownItem, DropdownList } from '@patternfly/react-core';

type MetadataAnnotationsToolbarKebabProps = {
  onRemoveSelected: () => void;
  removeDisabled: boolean;
};

const MetadataAnnotationsToolbarKebab: FC<MetadataAnnotationsToolbarKebabProps> = ({
  onRemoveSelected,
  removeDisabled,
}) => {
  const { t } = useKubevirtTranslation();
  const [open, setOpen] = useState(false);

  return (
    <Dropdown
      toggle={KebabToggle({
        'aria-label': t('Annotations actions'),
        id: 'metadata-annotations-toolbar-kebab',
        isExpanded: open,
        onClick: () => setOpen((o) => !o),
      })}
      data-test="metadata-annotations-toolbar-kebab"
      isOpen={open}
      onOpenChange={setOpen}
      onSelect={() => setOpen(false)}
      popperProps={{ appendTo: getContentScrollableElement, position: 'right' }}
    >
      <DropdownList>
        <DropdownItem isDisabled={removeDisabled} key="remove-selected" onClick={onRemoveSelected}>
          {t('Remove')}
        </DropdownItem>
      </DropdownList>
    </Dropdown>
  );
};

export default MetadataAnnotationsToolbarKebab;
