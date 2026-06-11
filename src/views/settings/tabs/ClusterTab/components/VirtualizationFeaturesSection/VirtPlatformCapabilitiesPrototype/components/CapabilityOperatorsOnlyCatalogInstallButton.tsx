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
  installScope: 'bundle' | 'feature';
  installScopeEntries: CapabilityOperatorCatalogEntry[];
};

const CapabilityOperatorsOnlyCatalogInstallButton: FC<
  CapabilityOperatorsOnlyCatalogInstallButtonProps
> = ({ canManageAutopilot, installScope, installScopeEntries }) => {
  const { t } = useKubevirtTranslation();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle, isBundleInstallBlocked } =
    useInstallPlatformBundle();

  const installLabel = installScope === 'bundle' ? t('Install bundle') : t('Install feature');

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
          {installLabel}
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
      {installLabel}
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
