import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import {
  getCapabilityOperatorOverview,
  getMissingOperatorsForCapability,
} from '../utils/getCapabilityOperatorOverview';
import { getFeatureEcosystemStatusDisplay } from '../utils/getFeatureEcosystemStatusDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import EcosystemStatusLabel from './EcosystemStatusLabel';

type CapabilityFeatureEcosystemStatusCellProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityFeatureEcosystemStatusCell: FC<CapabilityFeatureEcosystemStatusCellProps> = ({
  capability,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { alternativeOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();

  const display = useMemo(() => {
    const operatorOverview = getCapabilityOperatorOverview(
      capability,
      operatorDetailsMap,
      isLiveScenario,
      alternativeOperatorsById,
    );
    const missingOperators = getMissingOperatorsForCapability(
      capability,
      operatorDetailsMap,
      isLiveScenario,
      alternativeOperatorsById,
    );

    return getFeatureEcosystemStatusDisplay(
      capability,
      operatorOverview,
      missingOperators.length,
      t,
    );
  }, [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap, t]);

  return <EcosystemStatusLabel display={display} />;
};

export default CapabilityFeatureEcosystemStatusCell;
