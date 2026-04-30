import React from 'react';
import { TFunction } from 'react-i18next';

import { isEmpty } from '@kubevirt-utils/utils/utils';
import { HelperText, HelperTextItem, SelectOptionProps } from '@patternfly/react-core';
import { InfoIcon } from '@patternfly/react-icons';

import { isValidK8sMetadataKey } from '../../../utils/metadataKeyValidation';

const invalidKeyMessage = (key: string, t: TFunction): string => {
  if (!key.trim()) {
    return t('Enter a key name.');
  }
  if (key.length > 253) {
    return t('Key is too long (max 253 characters).');
  }
  return t(
    'Key must use letters, numbers, "-", "_", or ".", and optional DNS-style prefixes (see Kubernetes label rules).',
  );
};

export const getCreateMetadataKeyOption = (
  filterValue: string,
  t: TFunction,
): SelectOptionProps => {
  const trimmed = filterValue.trim();
  if (isEmpty(trimmed)) {
    return {
      children: (
        <HelperText>
          <HelperTextItem icon={<InfoIcon />} variant="indeterminate">
            {t('Type a name to create a new key')}
          </HelperTextItem>
        </HelperText>
      ),
      isDisabled: true,
    };
  }

  if (!isValidK8sMetadataKey(trimmed)) {
    return {
      children: (
        <HelperText>
          <HelperTextItem variant="error">{invalidKeyMessage(trimmed, t)}</HelperTextItem>
        </HelperText>
      ),
      isDisabled: true,
    };
  }

  return {
    children: t('Create key "{{filterValue}}"', { filterValue: trimmed }),
    isDisabled: false,
  };
};
