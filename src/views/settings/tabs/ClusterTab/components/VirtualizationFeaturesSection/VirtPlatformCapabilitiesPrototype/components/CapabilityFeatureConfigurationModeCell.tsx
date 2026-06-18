import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getFeatureConfigurationModeDisplay } from '../utils/getConfigurationModeDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import ConfigurationModeCell from './ConfigurationModeCell';

type CapabilityFeatureConfigurationModeCellProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityFeatureConfigurationModeCell: FC<CapabilityFeatureConfigurationModeCellProps> = ({
  capability,
}) => {
  const { t } = useKubevirtTranslation();
  const {
    alignedManagedObjectsById,
    disabledAssetsById,
    disabledOperatorsById,
    ignoredOperatorRecommendationRevisionById,
    ignoredRecommendationRevisionById,
    includeConditionalAssetsWhenHealthy,
  } = useVirtPlatformCapabilitiesAutopilot();

  const display = useMemo(
    () =>
      getFeatureConfigurationModeDisplay(
        capability,
        disabledAssetsById?.[capability.id],
        disabledOperatorsById?.[capability.id],
        alignedManagedObjectsById?.[capability.id],
        t,
        ignoredRecommendationRevisionById?.[capability.id],
        includeConditionalAssetsWhenHealthy
          ? { includeConditionalAssetsWhenHealthy: true }
          : undefined,
        ignoredOperatorRecommendationRevisionById?.[capability.id],
      ),
    [
      alignedManagedObjectsById,
      capability,
      disabledAssetsById,
      disabledOperatorsById,
      ignoredOperatorRecommendationRevisionById,
      ignoredRecommendationRevisionById,
      includeConditionalAssetsWhenHealthy,
      t,
    ],
  );

  return <ConfigurationModeCell display={display} showReviewRecommendationLink={false} />;
};

export default CapabilityFeatureConfigurationModeCell;
