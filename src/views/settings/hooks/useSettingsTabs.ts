import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { VIRTUALIZATION_PATHS } from '@kubevirt-utils/constants/constants';
import { useIsAdmin } from '@kubevirt-utils/hooks/useIsAdmin';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { isFeaturesConfigurationTabLayout } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/inventoryLayoutVariants';

import { getTabs, SETTINGS_TABS } from '../tabs';
import { useVirtCapabilityDemo } from '../tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/context/VirtCapabilityDemoContext';

export const useSettingsTabs = () => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = useIsAdmin();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const useFeaturesConfigurationTabLayout = isFeaturesConfigurationTabLayout(layoutVariantId);

  const tabs = useMemo(
    () => getTabs(isAdmin, t, useFeaturesConfigurationTabLayout).filter((tab) => tab.isEnabled),
    [isAdmin, t, useFeaturesConfigurationTabLayout],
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
    const previewFeaturesPathRegex = new RegExp(`/${settingsPath}/features/?$`);

    if (
      !useFeaturesConfigurationTabLayout &&
      featuresConfigurationPathRegex.test(location.pathname)
    ) {
      const basePath = location.pathname.replace(
        new RegExp(`/${settingsPath}.*$`),
        `/${settingsPath}`,
      );
      navigate(`${basePath}/${SETTINGS_TABS.CLUSTER}${location.hash}`, { replace: true });
      return;
    }

    if (useFeaturesConfigurationTabLayout && previewFeaturesPathRegex.test(location.pathname)) {
      const basePath = location.pathname.replace(
        new RegExp(`/${settingsPath}.*$`),
        `/${settingsPath}`,
      );
      navigate(`${basePath}/${SETTINGS_TABS.FEATURES_CONFIGURATION}${location.hash}`, {
        replace: true,
      });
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
    useFeaturesConfigurationTabLayout,
  ]);

  return { activeTab, redirectTab, tabs, useFeaturesConfigurationTabLayout };
};
