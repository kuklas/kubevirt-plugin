import { FC } from 'react';
import { TFunction } from 'i18next';

import ClusterTab from './tabs/ClusterTab/ClusterTab';
import FeaturesConfigurationTab from './tabs/FeaturesConfigurationTab/FeaturesConfigurationTab';
import PreviewFeaturesTab from './tabs/PreviewFeaturesTab/PreviewFeaturesTab';
import UserTab from './tabs/UserTab/UserTab';

export const SETTINGS_TABS = {
  CLUSTER: 'cluster',
  FEATURES: 'features',
  FEATURES_CONFIGURATION: 'features-configuration',
  USER: 'user',
} as const;

export type SettingsTab = (typeof SETTINGS_TABS)[keyof typeof SETTINGS_TABS];

export const SETTINGS_TABS_ARRAY: SettingsTab[] = Object.values(SETTINGS_TABS);

export type SettingsTabConfig = {
  Component: FC;
  dataTest: string;
  isEnabled: boolean;
  name: SettingsTab;
  title: string;
};

export const getTabs = (
  isAdmin: boolean,
  t: TFunction,
  useFeaturesConfigurationTabLayout = false,
): SettingsTabConfig[] => {
  const clusterTab: SettingsTabConfig = {
    Component: ClusterTab,
    dataTest: 'cluster-settings',
    isEnabled: isAdmin,
    name: SETTINGS_TABS.CLUSTER,
    title: t('Cluster'),
  };

  const userTab: SettingsTabConfig = {
    Component: UserTab,
    dataTest: 'user-settings',
    isEnabled: true,
    name: SETTINGS_TABS.USER,
    title: t('User'),
  };

  if (useFeaturesConfigurationTabLayout) {
    return [
      clusterTab,
      userTab,
      {
        Component: FeaturesConfigurationTab,
        dataTest: 'features-configuration',
        isEnabled: isAdmin,
        name: SETTINGS_TABS.FEATURES_CONFIGURATION,
        title: t('Features configuration'),
      },
    ];
  }

  return [
    clusterTab,
    userTab,
    {
      Component: PreviewFeaturesTab,
      dataTest: 'preview-features',
      isEnabled: isAdmin,
      name: SETTINGS_TABS.FEATURES,
      title: t('Preview features'),
    },
  ];
};
