import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Flex, FlexItem } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getCapabilityNavigationUrl } from '../utils/getCapabilityNavigationUrl';
import { getCapabilityOperatorOverview } from '../utils/getCapabilityOperatorOverview';
import { getCapabilityOperatorStatusDisplay } from '../utils/getCapabilityOperatorStatusDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import FeatureStatusLabel from './FeatureStatusLabel';

type CapabilityOperatorStatusCellProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityOperatorStatusCell: FC<CapabilityOperatorStatusCellProps> = ({ capability }) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { alternativeOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const { operatorDetailsMap, operatorItemsMap, operatorResources } =
    useVirtualizationFeaturesContext();

  const display = useMemo(
    () =>
      getCapabilityOperatorStatusDisplay(capability, {
        alternativeOperatorsById,
        isLiveScenario,
        operatorDetailsMap,
        t,
      }),
    [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap, t],
  );

  const operatorOverview = useMemo(
    () =>
      getCapabilityOperatorOverview(
        capability,
        operatorDetailsMap,
        isLiveScenario,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap],
  );

  const viewUrl = useMemo(
    () =>
      getCapabilityNavigationUrl(
        capability,
        operatorOverview.status,
        operatorItemsMap,
        operatorResources,
        operatorDetailsMap,
        activeNamespace,
      ),
    [
      activeNamespace,
      capability,
      operatorDetailsMap,
      operatorItemsMap,
      operatorOverview.status,
      operatorResources,
    ],
  );

  const inlineAction =
    display.action === 'view' && display.actionLabel ? (
      <SettingsLink isInline to={viewUrl}>
        {display.actionLabel}
      </SettingsLink>
    ) : null;

  return (
    <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} wrap="wrap">
      <FlexItem>
        <FeatureStatusLabel display={display} />
      </FlexItem>
      {inlineAction ? <FlexItem shrink={{ default: 'shrink' }}>{inlineAction}</FlexItem> : null}
    </Flex>
  );
};

export default CapabilityOperatorStatusCell;
