import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import { formatLiteralYamlKeyValue } from '../utils/formatLiteralYamlKeyValue';
import { getAnnotationSourceKind } from '../utils/labelMetadataUtils';

import MetadataAnnotationRowActions from './MetadataAnnotationRowActions';

type MetadataAnnotationsTableProps = {
  onRemoveKeys: (keys: string[]) => void;
  onToggleKey: (key: string, checked: boolean) => void;
  pageRows: [string, string][];
  selectedKeys: Set<string>;
  showLiteralRows: boolean;
  start: number;
};

const MetadataAnnotationsTable: FC<MetadataAnnotationsTableProps> = ({
  onRemoveKeys,
  onToggleKey,
  pageRows,
  selectedKeys,
  showLiteralRows,
  start,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Table aria-label={t('Virtual machine annotations')} borders>
      <Thead>
        <Tr>
          <Th screenReaderText={t('Select row')} />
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
      {pageRows.map(([key, val], idx) => {
        const rowIndex = start + idx;
        const kind = getAnnotationSourceKind(key);
        const isSystem = kind === 'system';

        return (
          <Tbody key={key}>
            <Tr>
              <Td
                select={{
                  isDisabled: isSystem,
                  isSelected: selectedKeys.has(key),
                  onSelect: (_event, isSelecting) => onToggleKey(key, isSelecting),
                  rowIndex,
                }}
              />
              {showLiteralRows ? (
                <Td
                  className="kv-metadata-annotation-value kv-metadata-literal-line"
                  dataLabel={t('As in YAML')}
                >
                  {formatLiteralYamlKeyValue(key, val)}
                </Td>
              ) : (
                <>
                  <Td dataLabel={t('Key')}>{key}</Td>
                  <Td className="kv-metadata-annotation-value" dataLabel={t('Value')}>
                    {val}
                  </Td>
                </>
              )}
              <Td isActionCell>
                {!isSystem && (
                  <MetadataAnnotationRowActions
                    annotationKey={key}
                    onRemove={(k) => onRemoveKeys([k])}
                  />
                )}
              </Td>
            </Tr>
          </Tbody>
        );
      })}
    </Table>
  );
};

export default MetadataAnnotationsTable;
