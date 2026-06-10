import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Button, ButtonVariant, Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { getCapabilityFeatureInlineInstallActionLabel } from '../utils/getCapabilityFeatureInstallActionLabel';
import { getCapabilityNavigationUrl } from '../utils/getCapabilityNavigationUrl';
import {
  getCapabilityOperatorOverview,
  getCapabilityOperatorOverviewSummary,
  getMissingOperatorsForCapability,
} from '../utils/getCapabilityOperatorOverview';
import { getCapabilityInstallLabelDisplay } from '../utils/getInstallStatusLabelDisplay';
import { CapabilityInventoryItem } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import CapabilityInstallStatusLabel from './CapabilityInstallStatusLabel';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityOperatorCellProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityOperatorCell: FC<CapabilityOperatorCellProps> = ({ capability }) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { alternativeOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const { operatorDetailsMap, operatorItemsMap, operatorResources } =
    useVirtualizationFeaturesContext();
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

  const installLabelDisplay = useMemo(
    () => getCapabilityInstallLabelDisplay(operatorOverview, t),
    [operatorOverview, t],
  );

  const overviewSummary = useMemo(
    () => getCapabilityOperatorOverviewSummary(capability, operatorOverview, t),
    [capability, operatorOverview, t],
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

  const handleInstallAllMissing = useCallback(() => {
    installBundle(buildOperatorsToInstall(missingOperators));
  }, [installBundle, missingOperators]);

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

  const inlineInstallActionLabel = useMemo(
    () =>
      getCapabilityFeatureInlineInstallActionLabel(operatorOverview, missingOperators.length, t),
    [missingOperators.length, operatorOverview, t],
  );

  const installAllMissingAction = (() => {
    if (!inlineInstallActionLabel) {
      return null;
    }

    if (!canInstallOperatorsLoaded) {
      return <span className="virt-platform-capability-table__action-muted">—</span>;
    }

    if (!canInstallOperators) {
      return (
        <InsufficientPermissionsTooltip showTooltip>
          <span className="virt-platform-capability-table__action-muted">—</span>
        </InsufficientPermissionsTooltip>
      );
    }

    return (
      <Button onClick={handleInstallAllMissing} variant={ButtonVariant.link}>
        {inlineInstallActionLabel}
      </Button>
    );
  })();

  const degradedAction =
    operatorOverview.status === 'degraded' ? (
      <SettingsLink isInline to={viewUrl}>
        {t('View')}
      </SettingsLink>
    ) : null;

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-table__operators-cell virt-platform-capability-table__row-inline"
      gap={{ default: 'gapSm' }}
    >
      <FlexItem>
        <Tooltip content={overviewSummary}>
          <span>
            <CapabilityInstallStatusLabel display={installLabelDisplay} />
          </span>
        </Tooltip>
      </FlexItem>
      {installAllMissingAction && <FlexItem>{installAllMissingAction}</FlexItem>}
      {degradedAction && <FlexItem>{degradedAction}</FlexItem>}
    </Flex>
  );
};

export default CapabilityOperatorCell;
