import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';

import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import {
  CapabilityOperatorCatalogEntry,
  getMissingOperatorsFromCatalogEntries,
} from '../utils/capabilityOperatorCatalogEntries';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import DisconnectedCatalogInstallTooltip from './DisconnectedCatalogInstallTooltip';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityOperatorsOnlyCatalogInstallButtonProps = {
  canManageAutopilot: boolean;
  installScopeEntries: CapabilityOperatorCatalogEntry[];
};

const CapabilityOperatorsOnlyCatalogInstallButton: FC<
  CapabilityOperatorsOnlyCatalogInstallButtonProps
> = ({ canManageAutopilot, installScopeEntries }) => {
  const { t } = useKubevirtTranslation();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle, isBundleInstallBlocked } =
    useInstallPlatformBundle();

  const missingOperators = useMemo(
    () => getMissingOperatorsFromCatalogEntries(installScopeEntries),
    [installScopeEntries],
  );

  const handleInstall = useCallback(() => {
    installBundle(buildOperatorsToInstall(missingOperators));
  }, [installBundle, missingOperators]);

  if (!canManageAutopilot || !canInstallOperatorsLoaded) {
    return null;
  }

  if (!canInstallOperators && !isBundleInstallBlocked) {
    return (
      <InsufficientPermissionsTooltip showTooltip>
        <Button isDisabled variant={ButtonVariant.primary}>
          {t('Install recommended bundle')}
        </Button>
      </InsufficientPermissionsTooltip>
    );
  }

  const installButton = (
    <Button
      data-test="virt-platform-catalog-install-all"
      onClick={handleInstall}
      variant={ButtonVariant.primary}
    >
      {t('Install recommended bundle')}
    </Button>
  );

  if (isBundleInstallBlocked) {
    return (
      <DisconnectedCatalogInstallTooltip showTooltip>
        <span>{installButton}</span>
      </DisconnectedCatalogInstallTooltip>
    );
  }

  return installButton;
};

export default CapabilityOperatorsOnlyCatalogInstallButton;
