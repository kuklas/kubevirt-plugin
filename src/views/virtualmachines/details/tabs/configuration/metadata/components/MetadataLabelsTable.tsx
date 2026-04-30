import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import { DisplayRow } from '../utils/displayRowTypes';

import MetadataLabelRowActions from './MetadataLabelRowActions';
import MetadataLabelSearchClickTarget from './MetadataLabelSearchClickTarget';
import MetadataLabelsExpandTd from './MetadataLabelsExpandTd';
import MetadataLabelsLabelGroup from './MetadataLabelsLabelGroup';
import MetadataLabelsSystemGroup from './MetadataLabelsSystemGroup';

type MetadataLabelsTableProps = {
  isGroupExpanded: (groupId: string) => boolean;
  onRemoveKeys: (keys: string[]) => void;
  onSearchForLabel?: (key: string, value: string) => void;
  onToggleKey: (key: string, checked: boolean) => void;
  onToggleLabelGroupKeys: (entries: [string, string][], checked: boolean) => void;
  pageRows: DisplayRow[];
  selectedKeys: Set<string>;
  setSystemExpanded: (v: ((b: boolean) => boolean) | boolean) => void;
  showLiteralRows: boolean;
  start: number;
  systemExpanded: boolean;
  toggleGroupExpanded: (groupId: string) => void;
};

const MetadataLabelsTable: FC<MetadataLabelsTableProps> = ({
  isGroupExpanded,
  onRemoveKeys,
  onSearchForLabel,
  onToggleKey,
  onToggleLabelGroupKeys,
  pageRows,
  selectedKeys,
  setSystemExpanded,
  showLiteralRows,
  start,
  systemExpanded,
  toggleGroupExpanded,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Table aria-label={t('Virtual machine labels')} borders>
      <Thead>
        <Tr>
          <Th screenReaderText={t('Select row')} />
          <Th screenReaderText={t('Expand')} />
          {showLiteralRows ? (
            <Th>{t('As in YAML')}</Th>
          ) : (
            <>
              <Th>{t('Key')}</Th>
              <Th>{t('Value')}</Th>
            </>
          )}
          <Th screenReaderText={t('Actions')} />
        </Tr>
      </Thead>
      {pageRows.map((row, idx) => {
        const rowIndex = start + idx;

        if (row.type === 'system') {
          return (
            <MetadataLabelsSystemGroup
              key="system-labels-group"
              onSearchForLabel={onSearchForLabel}
              row={row}
              rowIndex={rowIndex}
              setSystemExpanded={setSystemExpanded}
              showLiteralRows={showLiteralRows}
              systemExpanded={systemExpanded}
            />
          );
        }

        if (row.type === 'label-group') {
          return (
            <MetadataLabelsLabelGroup
              isGroupExpanded={isGroupExpanded}
              key={`label-group-${row.groupId}`}
              onRemoveKeys={onRemoveKeys}
              onSearchForLabel={onSearchForLabel}
              onToggleLabelGroupKeys={onToggleLabelGroupKeys}
              row={row}
              rowIndex={rowIndex}
              selectedKeys={selectedKeys}
              showLiteralRows={showLiteralRows}
              toggleGroupExpanded={toggleGroupExpanded}
            />
          );
        }

        const [key, val] = row.entry;
        return (
          <Tbody key={key}>
            <Tr>
              <Td
                select={{
                  isSelected: selectedKeys.has(key),
                  onSelect: (_event, isSelecting) => onToggleKey(key, isSelecting),
                  rowIndex,
                }}
              />
              <MetadataLabelsExpandTd disabled rowIndex={rowIndex} />
              {showLiteralRows ? (
                <Td className="kv-metadata-literal-line" dataLabel={t('As in YAML')}>
                  <MetadataLabelSearchClickTarget
                    display="literal"
                    labelKey={key}
                    labelValue={val}
                    onSearchForLabel={onSearchForLabel}
                  />
                </Td>
              ) : (
                <>
                  <Td dataLabel={t('Key')}>{key}</Td>
                  <Td dataLabel={t('Value')}>
                    <MetadataLabelSearchClickTarget
                      display="value"
                      labelKey={key}
                      labelValue={val}
                      onSearchForLabel={onSearchForLabel}
                    />
                  </Td>
                </>
              )}
              <Td isActionCell>
                <MetadataLabelRowActions labelKey={key} onRemove={(k) => onRemoveKeys([k])} />
              </Td>
            </Tr>
          </Tbody>
        );
      })}
    </Table>
  );
};

export default MetadataLabelsTable;
