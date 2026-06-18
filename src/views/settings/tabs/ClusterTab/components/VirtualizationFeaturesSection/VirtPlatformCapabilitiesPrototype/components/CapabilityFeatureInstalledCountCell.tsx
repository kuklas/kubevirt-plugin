import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { getCapabilityFeatureInstalledText } from '../utils/getCapabilityFeatureInstalledText';
import {
  getCapabilityOperatorOverview,
  getMissingOperatorsForCapability,
} from '../utils/getCapabilityOperatorOverview';
import { isCapabilityOperatorInstallIncomplete } from '../utils/isCapabilityOperatorInstallIncomplete';
import { CapabilityInventoryItem } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

type CapabilityFeatureInstalledCountCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
};

const CapabilityFeatureInstalledCountCell: FC<CapabilityFeatureInstalledCountCellProps> = ({
  canManageAutopilot,
  capability,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const { alternativeOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle } =
    useInstallPlatformBundle();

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

  const missingOperators = useMemo(
    () =>
      getMissingOperatorsForCapability(
        capability,
        operatorDetailsMap,
        isLiveScenario,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap],
  );

  const installedText = useMemo(
    () => getCapabilityFeatureInstalledText(operatorOverview, t),
    [operatorOverview, t],
  );

  const showInstallProgress = isCapabilityOperatorInstallIncomplete(operatorOverview);

  const handleInstall = useCallback(() => {
    installBundle(buildOperatorsToInstall(missingOperators));
  }, [installBundle, missingOperators]);

  const showInstallAction =
    missingOperators.length > 0 &&
    canInstallOperatorsLoaded &&
    canInstallOperators &&
    canManageAutopilot;

  if (!showInstallProgress) {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  return (
    <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} wrap="wrap">
      <FlexItem>{installedText}</FlexItem>
      {showInstallAction ? (
        <FlexItem shrink={{ default: 'shrink' }}>
          <Button onClick={handleInstall} variant={ButtonVariant.link}>
            {t('Install')}
          </Button>
        </FlexItem>
      ) : null}
    </Flex>
  );
};

export default CapabilityFeatureInstalledCountCell;
