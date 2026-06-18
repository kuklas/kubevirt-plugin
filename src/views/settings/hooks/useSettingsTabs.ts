import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { VIRTUALIZATION_PATHS } from '@kubevirt-utils/constants/constants';
import { useIsAdmin } from '@kubevirt-utils/hooks/useIsAdmin';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  getSettingsTabsLayoutMode,
  SettingsTabsLayoutMode,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/inventoryLayoutVariants';

import { getTabs, SETTINGS_TABS } from '../tabs';
import { useVirtCapabilityDemo } from '../tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/context/VirtCapabilityDemoContext';

export const useSettingsTabs = () => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = useIsAdmin();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const settingsTabsLayoutMode = getSettingsTabsLayoutMode(layoutVariantId);
  const useFeaturesConfigurationTabLayout = settingsTabsLayoutMode === 'features-configuration';
  const useRecommendedVirtualizationFeaturesTabLayout =
    settingsTabsLayoutMode === 'recommended-virtualization-features';

  const tabs = useMemo(
    () =>
      getTabs(isAdmin, t, settingsTabsLayoutMode, layoutVariantId).filter((tab) => tab.isEnabled),
    [isAdmin, layoutVariantId, settingsTabsLayoutMode, t],
  );

  const getActiveTabFromURL = useCallback(() => {
    const settingsPath = VIRTUALIZATION_PATHS.SETTINGS;
    const isExactSettingsPath = new RegExp(`/${settingsPath}/?$`).test(location.pathname);
    if (isExactSettingsPath) {
      return null;
    }

    const matchedTab = tabs.find((tab) => {
      const tabRegex = new RegExp(`/${settingsPath}/${tab.name}/?$`);
      return tabRegex.test(location.pathname);
    });

    if (matchedTab) {
      return matchedTab.name;
    }

    return null;
  }, [location.pathname, tabs]);

  const [activeTab, setActiveTab] = useState<string>(() => {
    const tabFromURL = getActiveTabFromURL();
    return tabFromURL || tabs[0]?.name || '';
  });

  const redirectTab = useCallback(
    (name: string, replace = false) => {
      setActiveTab(name);
      const settingsPath = VIRTUALIZATION_PATHS.SETTINGS;
      const basePath = location.pathname.replace(
        new RegExp(`/${settingsPath}.*$`),
        `/${settingsPath}`,
      );
      const redirectPath = `${basePath}/${name}`;
      navigate(redirectPath, { replace });
    },
    [location.pathname, navigate],
  );

  useEffect(() => {
    const settingsPath = VIRTUALIZATION_PATHS.SETTINGS;
    const featuresConfigurationPathRegex = new RegExp(`/${settingsPath}/features-configuration/?$`);
    const recommendedFeaturesPathRegex = new RegExp(
      `/${settingsPath}/recommended-virtualization-features/?$`,
    );
    const previewFeaturesPathRegex = new RegExp(`/${settingsPath}/features/?$`);
    const basePath = location.pathname.replace(
      new RegExp(`/${settingsPath}.*$`),
      `/${settingsPath}`,
    );

    const redirectToTab = (tabName: string) => {
      navigate(`${basePath}/${tabName}${location.hash}`, { replace: true });
    };

    const isTabAvailableForLayout = (layoutMode: SettingsTabsLayoutMode, tabName: string) => {
      if (tabName === SETTINGS_TABS.FEATURES_CONFIGURATION) {
        return layoutMode === 'features-configuration';
      }

      if (tabName === SETTINGS_TABS.RECOMMENDED_VIRTUALIZATION_FEATURES) {
        return layoutMode === 'recommended-virtualization-features';
      }

      if (tabName === SETTINGS_TABS.FEATURES) {
        return layoutMode !== 'features-configuration';
      }

      return true;
    };

    if (
      featuresConfigurationPathRegex.test(location.pathname) &&
      !isTabAvailableForLayout(settingsTabsLayoutMode, SETTINGS_TABS.FEATURES_CONFIGURATION)
    ) {
      redirectToTab(SETTINGS_TABS.CLUSTER);
      return;
    }

    if (
      recommendedFeaturesPathRegex.test(location.pathname) &&
      !isTabAvailableForLayout(
        settingsTabsLayoutMode,
        SETTINGS_TABS.RECOMMENDED_VIRTUALIZATION_FEATURES,
      )
    ) {
      redirectToTab(SETTINGS_TABS.CLUSTER);
      return;
    }

    if (useFeaturesConfigurationTabLayout && previewFeaturesPathRegex.test(location.pathname)) {
      redirectToTab(SETTINGS_TABS.FEATURES_CONFIGURATION);
      return;
    }

    const tabFromURL = getActiveTabFromURL();

    if (tabFromURL) {
      setActiveTab(tabFromURL);
      return;
    }

    if (tabs.some((tab) => tab.name === activeTab)) {
      return;
    }

    redirectTab(tabs[0]?.name, true);
  }, [
    activeTab,
    getActiveTabFromURL,
    location.hash,
    location.pathname,
    navigate,
    redirectTab,
    tabs,
    settingsTabsLayoutMode,
    useFeaturesConfigurationTabLayout,
  ]);

  return {
    activeTab,
    redirectTab,
    tabs,
    useFeaturesConfigurationTabLayout,
    useRecommendedVirtualizationFeaturesTabLayout,
  };
};
