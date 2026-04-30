import React, { FC, useMemo } from 'react';

import { getSelectDataTestProps } from '@kubevirt-utils/utils/selectDataTest';
import { isEmpty } from '@kubevirt-utils/utils/utils';
import { MultiTypeaheadSelect, MultiTypeaheadSelectOption } from '@patternfly/react-templates';

type MultiSelectTypeaheadProps = {
  /** Flat list of option values; ignored when `structuredOptions` is set. */
  allResourceNames?: string[];
  'data-test'?: string;
  emptyValuePlaceholder?: string;
  hasCheckboxes?: boolean;
  initialInputValue?: string;
  selectedResourceNames: string[];
  selectPlaceholder?: string;
  setSelectedResourceNames: (selected: string[]) => void;
  /** Full PatternFly options (e.g. grouped labels). When set, `allResourceNames` is not used. */
  structuredOptions?: MultiTypeaheadSelectOption[];
};

const MultiSelectTypeahead: FC<MultiSelectTypeaheadProps> = ({
  allResourceNames = [],
  'data-test': dataTest,
  emptyValuePlaceholder = '',
  hasCheckboxes,
  initialInputValue,
  selectedResourceNames,
  selectPlaceholder,
  setSelectedResourceNames,
  structuredOptions,
}) => {
  const resourceOptions = useMemo<MultiTypeaheadSelectOption[]>(() => {
    if (structuredOptions) {
      return structuredOptions;
    }
    return allResourceNames.map((resourceName) => ({
      content: resourceName,
      hasCheckbox: hasCheckboxes,
      isSelected: selectedResourceNames.includes(resourceName),
      selected: selectedResourceNames.includes(resourceName),
      value: resourceName,
    }));
  }, [allResourceNames, hasCheckboxes, selectedResourceNames, structuredOptions]);

  return (
    <MultiTypeaheadSelect
      onSelectionChange={(_e, selectedProjects: string[]) => {
        setSelectedResourceNames(selectedProjects);
      }}
      initialInputValue={initialInputValue}
      initialOptions={resourceOptions}
      isScrollable
      placeholder={isEmpty(selectedResourceNames) ? emptyValuePlaceholder : selectPlaceholder}
      {...getSelectDataTestProps(dataTest)}
    />
  );
};

export default MultiSelectTypeahead;
