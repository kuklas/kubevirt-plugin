import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Badge, Checkbox, Tooltip } from '@patternfly/react-core';
import { css } from '@patternfly/react-styles';
import tableStyles from '@patternfly/react-styles/css/components/Table/table';
import { ExpandableRowContent, Table, Tbody, Td, Tr } from '@patternfly/react-table';

import MetadataLabelSearchClickTarget from './MetadataLabelSearchClickTarget';
import MetadataLabelsExpandTd from './MetadataLabelsExpandTd';

type SystemRow = { keys: [string, string][]; type: 'system' };

type MetadataLabelsSystemGroupProps = {
  onSearchForLabel?: (key: string, value: string) => void;
  row: SystemRow;
  rowIndex: number;
  setSystemExpanded: (v: ((b: boolean) => boolean) | boolean) => void;
  showLiteralRows: boolean;
  systemExpanded: boolean;
};

const MetadataLabelsSystemGroup: FC<MetadataLabelsSystemGroupProps> = ({
  onSearchForLabel,
  row,
  rowIndex,
  setSystemExpanded,
  showLiteralRows,
  systemExpanded,
}) => {
  const { t } = useKubevirtTranslation();
  const outerColSpan = showLiteralRows ? 4 : 5;

  return (
    <Tbody isExpanded={systemExpanded}>
      <Tr className="kv-metadata-system-row">
        <Td className={css(tableStyles.tableCheck)}>
          <Tooltip content={t('System labels cannot be removed.')}>
            <span style={{ display: 'inline-block' }} tabIndex={0}>
              <Checkbox
                aria-label={t('System labels')}
                id={`metadata-system-labels-select-${rowIndex}`}
                isChecked={false}
                isDisabled
                onChange={() => {}}
              />
            </span>
          </Tooltip>
        </Td>
        <MetadataLabelsExpandTd
          isExpanded={systemExpanded}
          onToggle={() => setSystemExpanded((e) => !e)}
          rowIndex={rowIndex}
        />
        {showLiteralRows ? (
          <Td dataLabel={t('As in YAML')}>
            <span className="kv-metadata-muted">
              {t('System managed')} <Badge isRead>{row.keys.length}</Badge>
            </span>
            <div className="kv-metadata-muted">{t('Expand to view each entry as in YAML.')}</div>
          </Td>
        ) : (
          <>
            <Td dataLabel={t('Key')}>
              <span className="kv-metadata-muted">
                {t('System managed')} <Badge isRead>{row.keys.length}</Badge>
              </span>
            </Td>
            <Td className="kv-metadata-muted" dataLabel={t('Value')}>
              {t('Expand to view all')}
            </Td>
          </>
        )}
        <Td isActionCell />
      </Tr>
      <Tr isExpanded={systemExpanded}>
        <Td colSpan={outerColSpan}>
          <ExpandableRowContent>
            <Table aria-label={t('System labels')} borders variant="compact">
              <Tbody>
                {row.keys.map(([k, v]) =>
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
                    </Tr>
                  ) : (
                    <Tr key={k}>
                      <Td>{k}</Td>
                      <Td>
                        <MetadataLabelSearchClickTarget
                          display="value"
                          labelKey={k}
                          labelValue={v}
                          onSearchForLabel={onSearchForLabel}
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

export default MetadataLabelsSystemGroup;
