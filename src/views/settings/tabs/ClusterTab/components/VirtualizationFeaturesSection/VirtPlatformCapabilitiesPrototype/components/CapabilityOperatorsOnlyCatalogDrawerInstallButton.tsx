import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import DisconnectedCatalogInstallTooltip from './DisconnectedCatalogInstallTooltip';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityOperatorsOnlyCatalogDrawerInstallButtonProps = {
  entry: CapabilityOperatorCatalogEntry;
};

const CapabilityOperatorsOnlyCatalogDrawerInstallButton: FC<
  CapabilityOperatorsOnlyCatalogDrawerInstallButtonProps
> = ({ entry }) => {
  const { t } = useKubevirtTranslation();
  const { operatorRow } = entry;
  const { isDisconnectedPreflightComplete, requiresDisconnectedPreflight, scenarioId } =
    useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const isBundleInstallBlocked = requiresDisconnectedPreflight && !isDisconnectedPreflightComplete;
  const { operatorItemsMap } = useVirtualizationFeaturesContext();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle } =
    useInstallPlatformBundle();

  const hasInstallablePackage = Boolean(operatorItemsMap?.[operatorRow.operatorName]?.[0]);
  const canInstallOperator =
    operatorRow.status === 'missing' && !operatorRow.usingAlternativeSolution;

  const handleInstall = useCallback(() => {
    installBundle(buildOperatorsToInstall([operatorRow.operatorName]));
  }, [installBundle, operatorRow.operatorName]);

  const installButton = useMemo(
    () => (
      <Button
        data-test="virt-platform-catalog-operator-install"
        onClick={handleInstall}
        variant={ButtonVariant.primary}
      >
        {t('Install')}
      </Button>
    ),
    [handleInstall, t],
  );

  if (!canInstallOperator) {
    return null;
  }

  if (!canInstallOperatorsLoaded) {
    return (
      <Button isDisabled isLoading variant={ButtonVariant.primary}>
        {t('Install')}
      </Button>
    );
  }

  if (!canInstallOperators && !isBundleInstallBlocked) {
    return (
      <InsufficientPermissionsTooltip showTooltip>
        <Button isDisabled variant={ButtonVariant.primary}>
          {t('Install')}
        </Button>
      </InsufficientPermissionsTooltip>
    );
  }

  if (isLiveScenario && !hasInstallablePackage) {
    return (
      <Button isDisabled variant={ButtonVariant.primary}>
        {t('Install')}
      </Button>
    );
  }

  if (isBundleInstallBlocked) {
    return (
      <DisconnectedCatalogInstallTooltip showTooltip>
        <span>{installButton}</span>
      </DisconnectedCatalogInstallTooltip>
    );
  }

  return installButton;
};

export default CapabilityOperatorsOnlyCatalogDrawerInstallButton;
