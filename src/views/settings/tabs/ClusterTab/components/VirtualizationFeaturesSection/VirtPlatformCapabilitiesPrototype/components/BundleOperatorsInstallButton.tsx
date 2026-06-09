import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';

import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { CapabilityInventoryItem } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import DisconnectedCatalogInstallTooltip from './DisconnectedCatalogInstallTooltip';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type BundleOperatorsInstallButtonProps = {
  installButtonLabel?: string;
  items: CapabilityInventoryItem[];
};

const BundleOperatorsInstallButton: FC<BundleOperatorsInstallButtonProps> = ({
  installButtonLabel,
  items,
}) => {
  const { t } = useKubevirtTranslation();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle, isBundleInstallBlocked } =
    useInstallPlatformBundle();

  const missingOperators = useMemo(() => {
    const set = new Set(
      filterBundleOperatorNames(
        items.filter((item) => item.installStatus === 'missing').flatMap((item) => item.operators),
      ),
    );
    return Array.from(set);
  }, [items]);

  const canInstallSomething = missingOperators.length > 0;

  const doInstallMissing = useCallback(() => {
    installBundle(buildOperatorsToInstall(missingOperators));
  }, [installBundle, missingOperators]);

  if (!canInstallOperatorsLoaded) {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  if (!canInstallOperators && !isBundleInstallBlocked) {
    return (
      <InsufficientPermissionsTooltip showTooltip>
        <span className="virt-platform-capability-table__action-muted">—</span>
      </InsufficientPermissionsTooltip>
    );
  }

  const installButton = (
    <Button
      isDisabled={!canInstallSomething || isBundleInstallBlocked}
      onClick={doInstallMissing}
      variant={ButtonVariant.primary}
    >
      {installButtonLabel ?? t('Install recommended')}
    </Button>
  );

  if (isBundleInstallBlocked) {
    return (
      <DisconnectedCatalogInstallTooltip showTooltip>
        {installButton}
      </DisconnectedCatalogInstallTooltip>
    );
  }

  return installButton;
};

export default BundleOperatorsInstallButton;
