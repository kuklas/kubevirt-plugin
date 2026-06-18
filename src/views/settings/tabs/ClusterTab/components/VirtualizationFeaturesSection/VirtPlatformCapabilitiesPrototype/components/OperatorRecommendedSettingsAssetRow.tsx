import React, { FC, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { getManagedAssetDisplayLabel } from '../utils/getManagedAssetDisplayLabel';

import AutopilotAssetConfigCompare from './AutopilotAssetConfigCompare';

type OperatorRecommendedSettingsAssetRowProps = {
  asset: ResolvedAutopilotAsset;
  defaultExpanded?: boolean;
  operatorLabel: string;
  rowIndex: number;
};

const OperatorRecommendedSettingsAssetRow: FC<OperatorRecommendedSettingsAssetRowProps> = ({
  asset,
  defaultExpanded = true,
  operatorLabel,
  rowIndex,
}) => {
  const { t } = useKubevirtTranslation();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const resourceLabel = getManagedAssetDisplayLabel(asset.asset, t);

  return (
    <Tbody isExpanded={isExpanded}>
      <Tr data-test={`virt-platform-recommended-asset-${asset.asset}`}>
        <Td
          expand={{
            expandId: `recommended-asset-${asset.asset}`,
            isExpanded,
            onToggle: () => setIsExpanded((prev) => !prev),
            rowIndex,
          }}
          className="virt-platform-cascade-table__expand-cell"
        />
        <Td className="virt-platform-cascade-table__name-cell" dataLabel={t('Operator')}>
          {operatorLabel}
        </Td>
        <Td
          className="virt-platform-cascade-table__installed-cell"
          dataLabel={t('Object / Resource')}
        >
          <Button
            className="virt-platform-cascade-table__asset-link"
            onClick={() => setIsExpanded((prev) => !prev)}
            variant={ButtonVariant.link}
          >
            {resourceLabel}
          </Button>
        </Td>
      </Tr>
      <Tr isExpanded={isExpanded}>
        <Td colSpan={3} noPadding>
          <ExpandableRowContent>
            <div className="virt-platform-autopilot-asset-config-modal__body virt-platform-operator-recommended-settings-modal__compare">
              <AutopilotAssetConfigCompare
                asset={asset}
                isActive={isExpanded}
                viewState="compare"
              />
            </div>
          </ExpandableRowContent>
        </Td>
      </Tr>
    </Tbody>
  );
};

export default OperatorRecommendedSettingsAssetRow;
