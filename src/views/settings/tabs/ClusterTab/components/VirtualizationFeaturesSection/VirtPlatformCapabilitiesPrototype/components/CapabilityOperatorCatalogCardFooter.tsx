import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import { getOperatorInstallLabelDisplay } from '../utils/getInstallStatusLabelDisplay';

type CapabilityOperatorCatalogCardFooterProps = {
  entry: CapabilityOperatorCatalogEntry;
};

const CapabilityOperatorCatalogCardFooter: FC<CapabilityOperatorCatalogCardFooterProps> = ({
  entry,
}) => {
  const { t } = useKubevirtTranslation();
  const { operatorRow } = entry;

  if (operatorRow.status === 'installing') {
    return null;
  }

  const display = getOperatorInstallLabelDisplay(operatorRow, t);

  return (
    <div className="virt-platform-capability-catalog__card-footer">
      <span className="virt-platform-capability-catalog__card-install-status">{display.text}</span>
    </div>
  );
};

export default CapabilityOperatorCatalogCardFooter;
