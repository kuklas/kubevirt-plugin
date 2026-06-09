import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router';

import {
  FEATURES_CONFIGURATION_SUBTAB_KEYS,
  FeaturesConfigurationSubtabKey,
  getFeaturesConfigurationSubtabFromHash,
} from '../constants';

export const useFeaturesConfigurationSubtabs = () => {
  const location = useLocation();

  const [activeSubtab, setActiveSubtab] = useState<FeaturesConfigurationSubtabKey>(() =>
    getFeaturesConfigurationSubtabFromHash(location.hash),
  );

  const setSubtab = useCallback((subtab: FeaturesConfigurationSubtabKey) => {
    setActiveSubtab(subtab);
  }, []);

  useEffect(() => {
    setActiveSubtab(getFeaturesConfigurationSubtabFromHash(location.hash));
  }, [location.hash]);

  return {
    activeSubtab,
    featureEnablementSubtabKey: FEATURES_CONFIGURATION_SUBTAB_KEYS.FEATURE_ENABLEMENT,
    recommendedSubtabKey: FEATURES_CONFIGURATION_SUBTAB_KEYS.RECOMMENDED,
    setSubtab,
  };
};
