import React, { Dispatch, FC, SetStateAction } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Checkbox, FormGroup } from '@patternfly/react-core';

type InheritNamespaceMetadataCheckboxProps = {
  inheritNamespaceMetadata: boolean;
  setInheritNamespaceMetadata: Dispatch<SetStateAction<boolean>>;
};

const InheritNamespaceMetadataCheckbox: FC<InheritNamespaceMetadataCheckboxProps> = ({
  inheritNamespaceMetadata,
  setInheritNamespaceMetadata,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <FormGroup className="InheritNamespaceMetadataCheckbox" fieldId="inherit-namespace-metadata">
      <Checkbox
        id="inherit-namespace-metadata"
        isChecked={inheritNamespaceMetadata}
        label={t('Inherit labels and annotations from the namespace')}
        onChange={(_, checked: boolean) => setInheritNamespaceMetadata(checked)}
      />
    </FormGroup>
  );
};

export default InheritNamespaceMetadataCheckbox;
