import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import { DisplayRow } from '../utils/displayRowTypes';

import MetadataLabelRowActions from './MetadataLabelRowActions';
import MetadataLabelSearchClickTarget from './MetadataLabelSearchClickTarget';

type MetadataLabelsTableProps = {
  onRemoveKeys: (keys: string[]) => void;
  onSearchForLabel?: (key: string, value: string) => void;
  pageRows: DisplayRow[];
  showLiteralRows: boolean;
};

const MetadataLabelsTable: FC<MetadataLabelsTableProps> = ({
  onRemoveKeys,
  onSearchForLabel,
  pageRows,
  showLiteralRows,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Table aria-label={t('Virtual machine labels')} borders>
      <Thead>
        <Tr>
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
      {pageRows.map((row) => {
        const [key, val] = row.entry;
        const isSystem = row.type === 'system-label';

        return (
          <Tbody key={`${row.type}-${key}`}>
            <Tr className={isSystem ? 'kv-metadata-system-row' : undefined}>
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
                  <Td className={isSystem ? 'kv-metadata-muted' : undefined} dataLabel={t('Key')}>
                    {key}
                  </Td>
                  <Td className={isSystem ? 'kv-metadata-muted' : undefined} dataLabel={t('Value')}>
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
                {!isSystem && (
                  <MetadataLabelRowActions labelKey={key} onRemove={(k) => onRemoveKeys([k])} />
                )}
              </Td>
            </Tr>
          </Tbody>
        );
      })}
    </Table>
  );
};

export default MetadataLabelsTable;
