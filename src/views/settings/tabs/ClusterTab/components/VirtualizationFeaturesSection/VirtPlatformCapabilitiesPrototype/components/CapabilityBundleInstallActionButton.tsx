import React, { FC } from 'react';

import { Button, ButtonVariant } from '@patternfly/react-core';

import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import DisconnectedCatalogInstallTooltip from './DisconnectedCatalogInstallTooltip';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityBundleInstallActionButtonProps = {
  'data-test'?: string;
  isDisabled?: boolean;
  label: string;
  onClick: () => void;
};

const CapabilityBundleInstallActionButton: FC<CapabilityBundleInstallActionButtonProps> = ({
  'data-test': dataTest,
  isDisabled = false,
  label,
  onClick,
}) => {
  const { canInstallOperators, canInstallOperatorsLoaded, isBundleInstallBlocked } =
    useInstallPlatformBundle();

  const button = (
    <Button
      data-test={dataTest}
      isDisabled={isDisabled || isBundleInstallBlocked}
      onClick={onClick}
      variant={ButtonVariant.primary}
    >
      {label}
    </Button>
  );

  if (!canInstallOperatorsLoaded) {
    return (
      <Button isDisabled isLoading variant={ButtonVariant.primary}>
        {label}
      </Button>
    );
  }

  if (!canInstallOperators && !isBundleInstallBlocked) {
    return (
      <InsufficientPermissionsTooltip showTooltip>
        <Button isDisabled variant={ButtonVariant.primary}>
          {label}
        </Button>
      </InsufficientPermissionsTooltip>
    );
  }

  if (isBundleInstallBlocked) {
    return (
      <DisconnectedCatalogInstallTooltip showTooltip>
        <span>{button}</span>
      </DisconnectedCatalogInstallTooltip>
    );
  }

  return button;
};

export default CapabilityBundleInstallActionButton;
