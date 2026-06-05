import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import { AngleRightIcon } from '@patternfly/react-icons';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { getCapabilityAutopilotDisplay } from '../utils/getCapabilityAutopilotDisplay';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityAssetsExpandedPanel from './CapabilityAssetsExpandedPanel';
import CapabilityAutopilotCell from './CapabilityAutopilotCell';
import CapabilityCardHelpIcon from './CapabilityCardHelpIcon';
import CapabilityOperatorCell from './CapabilityOperatorCell';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityInventoryTableRowProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  isExpanded: boolean;
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
  onToggleExpand: () => void;
  rowIndex: number;
};

const CapabilityInventoryTableRow: FC<CapabilityInventoryTableRowProps> = ({
  canManageAutopilot,
  capability,
  isExpanded,
  onAllowAutopilot,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestOptOut,
  onToggleExpand,
  rowIndex,
}) => {
  const { t } = useKubevirtTranslation();
  const { disabledAssetsById, disabledOperatorsById, setAssetAutopilotEnabled } =
    useVirtPlatformCapabilitiesAutopilot();
  const disabledAssets = disabledAssetsById?.[capability.id] ?? {};
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const assets = useMemo(
    () => resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    [capability, disabledAssets, disabledOperators],
  );
  const { isGlobalAutopilotEnabled } = useVirtPlatformCapabilitiesAutopilot();
  const autopilotDisplay = useMemo(
    () =>
      getCapabilityAutopilotDisplay(
        capability,
        isGlobalAutopilotEnabled,
        t,
        disabledAssets,
        disabledOperators,
      ),
    [capability, disabledAssets, disabledOperators, isGlobalAutopilotEnabled, t],
  );
  const hasAssets = assets.length > 0;
  const hasOperators = filterBundleOperatorNames(capability.operators).length > 0;
  const isOptedOut = !capability.autopilotEnabled;
  const isExpandable = hasOperators || hasAssets;

  return (
    <Tbody isExpanded={isExpanded}>
      <Tr data-test={`virt-platform-capability-row-${capability.id}`}>
        {isExpandable ? (
          <Td
            expand={{
              expandId: `capability-${capability.id}`,
              isExpanded,
              onToggle: onToggleExpand,
              rowIndex,
            }}
          />
        ) : (
          <Td>
            {isOptedOut && !hasOperators && (
              <Tooltip content={t('Expand is unavailable for this capability.')}>
                <span
                  aria-hidden="true"
                  className="virt-platform-capability-table__expand-disabled"
                >
                  <AngleRightIcon />
                </span>
              </Tooltip>
            )}
          </Td>
        )}
        <Td dataLabel={t('Features')}>
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
            <FlexItem>
              <span className="virt-platform-capability-table__capability-name">
                {capability.title}
              </span>
            </FlexItem>
            <FlexItem shrink={{ default: 'shrink' }}>
              <CapabilityCardHelpIcon capability={capability} />
            </FlexItem>
          </Flex>
        </Td>
        <Td dataLabel={t('Operators')}>
          <CapabilityOperatorCell capability={capability} />
        </Td>
        <Td dataLabel={t('Autopilot')}>
          <CapabilityAutopilotCell
            autopilotDisplay={autopilotDisplay}
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            isGlobalAutopilotEnabled={isGlobalAutopilotEnabled}
          />
        </Td>
        <Td className="virt-platform-capability-table__actions-cell" dataLabel={t('Actions')} />
      </Tr>
      {isExpandable && (
        <Tr isExpanded={isExpanded}>
          <Td colSpan={5} noPadding>
            <ExpandableRowContent>
              <CapabilityAssetsExpandedPanel
                onToggleAssetAutopilot={(assetName, enabled) =>
                  setAssetAutopilotEnabled(capability.id, assetName, enabled)
                }
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                disabledAssets={disabledAssets}
                onAllowAutopilot={onAllowAutopilot}
                onRequestAssetOptOut={onRequestAssetOptOut}
                onRequestOperatorOptOut={onRequestOperatorOptOut}
                onRequestOperatorUninstall={onRequestOperatorUninstall}
                onRequestOptOut={onRequestOptOut}
              />
            </ExpandableRowContent>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

export default CapabilityInventoryTableRow;
