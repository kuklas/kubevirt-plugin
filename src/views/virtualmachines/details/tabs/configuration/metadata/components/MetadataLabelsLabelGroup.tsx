import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Badge } from '@patternfly/react-core';
import { ExpandableRowContent, Table, Tbody, Td, Tr } from '@patternfly/react-table';

import { formatLabelGroupTitle } from '../utils/metadataDisplayRows';
import { getDisplayKeyInLabelGroup } from '../utils/multiValueLabelKeys';

import MetadataLabelRowActions from './MetadataLabelRowActions';
import MetadataLabelSearchClickTarget from './MetadataLabelSearchClickTarget';
import MetadataLabelsExpandTd from './MetadataLabelsExpandTd';

type LabelGroupRow = { entries: [string, string][]; groupId: string; type: 'label-group' };

type MetadataLabelsLabelGroupProps = {
  isGroupExpanded: (groupId: string) => boolean;
  onRemoveKeys: (keys: string[]) => void;
  onSearchForLabel?: (key: string, value: string) => void;
  onToggleLabelGroupKeys: (entries: [string, string][], checked: boolean) => void;
  row: LabelGroupRow;
  rowIndex: number;
  selectedKeys: Set<string>;
  showLiteralRows: boolean;
  toggleGroupExpanded: (groupId: string) => void;
};

const MetadataLabelsLabelGroup: FC<MetadataLabelsLabelGroupProps> = ({
  isGroupExpanded,
  onRemoveKeys,
  onSearchForLabel,
  onToggleLabelGroupKeys,
  row,
  rowIndex,
  selectedKeys,
  showLiteralRows,
  toggleGroupExpanded,
}) => {
  const { t } = useKubevirtTranslation();
  const expanded = isGroupExpanded(row.groupId);
  const allInGroup = row.entries.every(([k]) => selectedKeys.has(k));
  const outerColSpan = showLiteralRows ? 4 : 5;

  return (
    <Tbody isExpanded={expanded}>
      <Tr>
        <Td
          select={{
            isSelected: allInGroup,
            onSelect: (_event, isSelecting) => onToggleLabelGroupKeys(row.entries, isSelecting),
            rowIndex,
          }}
        />
        <MetadataLabelsExpandTd
          isExpanded={expanded}
          onToggle={() => toggleGroupExpanded(row.groupId)}
          rowIndex={rowIndex}
        />
        {showLiteralRows ? (
          <Td dataLabel={t('As in YAML')}>
            <strong>{formatLabelGroupTitle(row.groupId)}</strong>{' '}
            <Badge isRead>{row.entries.length}</Badge>
            <div className="kv-metadata-muted">{t('Expand to view each entry as in YAML.')}</div>
          </Td>
        ) : (
          <>
            <Td dataLabel={t('Key')}>
              <strong>{formatLabelGroupTitle(row.groupId)}</strong>{' '}
              <Badge isRead>{row.entries.length}</Badge>
            </Td>
            <Td className="kv-metadata-muted" dataLabel={t('Value')}>
              {t('Expand to view all')}
            </Td>
          </>
        )}
        <Td isActionCell />
      </Tr>
      <Tr isExpanded={expanded}>
        <Td colSpan={outerColSpan}>
          <ExpandableRowContent>
            <Table
              aria-label={t('{{name}} labels', {
                name: formatLabelGroupTitle(row.groupId),
              })}
              borders
              variant="compact"
            >
              <Tbody>
                {row.entries.map(([k, v]) =>
                  showLiteralRows ? (
                    <Tr key={k}>
                      <Td className="kv-metadata-literal-line">
                        <MetadataLabelSearchClickTarget
                          display="literal"
                          labelKey={k}
                          labelValue={v}
                          onSearchForLabel={onSearchForLabel}
                        />
                      </Td>
                      <Td isActionCell>
                        <MetadataLabelRowActions
                          labelKey={k}
                          onRemove={(key) => onRemoveKeys([key])}
                        />
                      </Td>
                    </Tr>
                  ) : (
                    <Tr key={k}>
                      <Td>{getDisplayKeyInLabelGroup(row.groupId, k, row.entries)}</Td>
                      <Td>
                        <MetadataLabelSearchClickTarget
                          display="value"
                          labelKey={k}
                          labelValue={v}
                          onSearchForLabel={onSearchForLabel}
                        />
                      </Td>
                      <Td isActionCell>
                        <MetadataLabelRowActions
                          labelKey={k}
                          onRemove={(key) => onRemoveKeys([key])}
                        />
                      </Td>
                    </Tr>
                  ),
                )}
              </Tbody>
            </Table>
          </ExpandableRowContent>
        </Td>
      </Tr>
    </Tbody>
  );
};

export default MetadataLabelsLabelGroup;
