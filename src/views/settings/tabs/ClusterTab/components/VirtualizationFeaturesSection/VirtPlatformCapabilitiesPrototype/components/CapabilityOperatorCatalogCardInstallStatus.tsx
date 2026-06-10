import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorInstallLabelDisplay } from '../utils/getInstallStatusLabelDisplay';

type CapabilityOperatorCatalogCardInstallStatusProps = {
  operatorRow: CapabilityOperatorRow;
};

const CapabilityOperatorCatalogCardInstallStatus: FC<
  CapabilityOperatorCatalogCardInstallStatusProps
> = ({ operatorRow }) => {
  const { t } = useKubevirtTranslation();
  const display = getOperatorInstallLabelDisplay(operatorRow, t);
  const isInstalled = !operatorRow.usingAlternativeSolution && operatorRow.status === 'healthy';

  if (isInstalled) {
    return (
      <span className="virt-platform-capability-catalog__card-install-status">{display.text}</span>
    );
  }

  return (
    <Label className="virt-platform-capability-catalog__card-badge" color={display.color}>
      {display.text}
    </Label>
  );
};

export default CapabilityOperatorCatalogCardInstallStatus;
