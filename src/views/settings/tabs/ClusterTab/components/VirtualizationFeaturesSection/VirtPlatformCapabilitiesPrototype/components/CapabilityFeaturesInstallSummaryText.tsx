import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

type CapabilityFeaturesInstallSummaryTextProps = {
  installed: number;
  total: number;
};

const CapabilityFeaturesInstallSummaryText: FC<CapabilityFeaturesInstallSummaryTextProps> = ({
  installed,
  total,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <span className="virt-platform-capabilities-section__install-summary">
      {t('{{installed}}/{{total}} features installed', { installed, total })}
    </span>
  );
};

export default CapabilityFeaturesInstallSummaryText;
