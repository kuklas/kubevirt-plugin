import React, { FC, useCallback, useMemo } from 'react';

import SelectTypeahead from '@kubevirt-utils/components/SelectTypeahead/SelectTypeahead';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { isValidK8sMetadataKey } from '../../utils/metadataKeyValidation';

import { getCreateMetadataKeyOption } from './utils/getCreateMetadataKeyOption';
import { buildMetadataKeyOptionGroups } from './buildMetadataKeyOptionGroups';

type MetadataKeyTypeaheadProps = {
  dataTestId: string;
  extraSessionKeys: string[];
  inputId: string;
  isSystemKey: (key: string) => boolean;
  onChange: (key: string) => void;
  onSessionKeyAdd: (key: string) => void;
  predefinedKeys: readonly string[];
  resourceKeys: string[];
  selectedKey: string;
};

const METADATA_KEY_MENU_MAX_HEIGHT = '17.5rem';

const MetadataKeyTypeahead: FC<MetadataKeyTypeaheadProps> = ({
  dataTestId,
  extraSessionKeys,
  inputId,
  isSystemKey,
  onChange,
  onSessionKeyAdd,
  predefinedKeys,
  resourceKeys,
  selectedKey,
}) => {
  const { t } = useKubevirtTranslation();
  const optionGroups = useMemo(
    () =>
      buildMetadataKeyOptionGroups(t, predefinedKeys, resourceKeys, extraSessionKeys, isSystemKey),
    [extraSessionKeys, isSystemKey, predefinedKeys, resourceKeys, t],
  );

  const addOption = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!isValidK8sMetadataKey(trimmed)) {
        return false;
      }
      onSessionKeyAdd(trimmed);
      return true;
    },
    [onSessionKeyAdd],
  );

  return (
    <SelectTypeahead
      addOption={addOption}
      canCreate
      clearButtonMode="selection"
      dataTestId={dataTestId}
      dividerBetweenOptionGroups
      getCreateAction={getCreateMetadataKeyOption}
      inputId={inputId}
      isFullWidth
      maxMenuHeight={METADATA_KEY_MENU_MAX_HEIGHT}
      menuFitContent={false}
      optionGroups={optionGroups}
      options={[]}
      placeholder={t('Search or create key')}
      popperProps={{ minWidth: 'min(100vw - 2rem, 22rem)' }}
      selectedValue={selectedKey}
      setSelectedValue={(next) => onChange(typeof next === 'string' ? next : '')}
    />
  );
};

export default MetadataKeyTypeahead;
