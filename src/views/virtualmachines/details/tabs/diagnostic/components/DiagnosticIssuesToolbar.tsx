import React, { FC } from 'react';

import FormPFSelect from '@kubevirt-utils/components/FormPFSelect/FormPFSelect';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  SearchInput,
  SelectOption,
  Toolbar,
  ToolbarContent,
  ToolbarGroup,
  ToolbarItem,
} from '@patternfly/react-core';

import {
  DIAGNOSTIC_SEVERITY_FILTER_VALUES,
  DiagnosticSeverityFilter,
  getDiagnosticSeverityFilterLabel,
} from '../utils/diagnosticConditionSeverity';

type DiagnosticIssuesToolbarProps = {
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: DiagnosticSeverityFilter) => void;
  searchValue: string;
  statusFilter: DiagnosticSeverityFilter;
};

const DiagnosticIssuesToolbar: FC<DiagnosticIssuesToolbarProps> = ({
  onSearchChange,
  onStatusFilterChange,
  searchValue,
  statusFilter,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <div className="VirtualMachineDiagnosticTab--issues-toolbar">
      <Toolbar className="VirtualMachineDiagnosticTab--toolbar">
        <ToolbarContent>
          <ToolbarGroup>
            <ToolbarItem>
              <div data-test-id="diagnostic-issues-severity-filter">
                <FormPFSelect
                  onSelect={(_event, value) =>
                    onStatusFilterChange(value as DiagnosticSeverityFilter)
                  }
                  toggleProps={{
                    'aria-label': t('Filter issues by status'),
                  }}
                  className="VirtualMachineDiagnosticTab--issues-filter"
                  selected={statusFilter}
                  selectedLabel={getDiagnosticSeverityFilterLabel(statusFilter, t)}
                >
                  {DIAGNOSTIC_SEVERITY_FILTER_VALUES.map((filter) => (
                    <SelectOption
                      data-test-id={`diagnostic-severity-${filter}`}
                      key={filter}
                      value={filter}
                    >
                      {getDiagnosticSeverityFilterLabel(filter, t)}
                    </SelectOption>
                  ))}
                </FormPFSelect>
              </div>
            </ToolbarItem>
            <ToolbarItem>
              <SearchInput
                aria-label={t('Search issues')}
                onChange={(_e, v) => onSearchChange(v)}
                onClear={() => onSearchChange('')}
                placeholder={t('Search across all issue types...')}
                value={searchValue}
              />
            </ToolbarItem>
          </ToolbarGroup>
        </ToolbarContent>
      </Toolbar>
    </div>
  );
};

export default DiagnosticIssuesToolbar;
