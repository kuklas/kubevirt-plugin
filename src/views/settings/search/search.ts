import { idIsHighlighted } from '@kubevirt-utils/components/SearchItem/useIsHighlighted';
import { VIRTUALIZATION_PATHS } from '@kubevirt-utils/constants/constants';
import { t } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { usesCapabilityInventoryTerminology } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/getInventoryCapabilityTerminology';
import {
  InventoryLayoutVariantId,
  SettingsTabsLayoutMode,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/inventoryLayoutVariants';
import {
  SearchItem,
  SearchItemGetter,
  SearchItemWithTab,
} from '@virtualmachines/details/tabs/configuration/utils/search';

import {
  CLUSTER_TAB_IDS,
  FEATURES_CONFIGURATION_TAB_IDS,
  PREVIEW_FEATURES_TAB_IDS,
  SEARCH_ITEM_CHILDREN_TREE,
  USER_TAB_IDS,
} from './constants';

export const getClusterTabIds: SearchItemGetter = () => [
  { id: CLUSTER_TAB_IDS.virtualizationFeatures, title: t('Virtualization features') },
  { id: CLUSTER_TAB_IDS.generalSettings, title: t('General settings') },
  { id: CLUSTER_TAB_IDS.liveMigration, title: t('Live migration') },
  { id: CLUSTER_TAB_IDS.memoryDensity, title: t('Memory density') },
  { id: CLUSTER_TAB_IDS.sshConfiguration, title: t('SSH configuration') },
  { id: CLUSTER_TAB_IDS.templatesManagement, title: t('Templates and images management') },
  { id: CLUSTER_TAB_IDS.automaticImagesDownload, title: t('Automatic images download') },
  {
    id: CLUSTER_TAB_IDS.automaticSubscriptionRhel,
    title: t('Automatic subscription of new RHEL VirtualMachines'),
  },
  { id: CLUSTER_TAB_IDS.bootableVolumesProject, title: t('Bootable volumes project') },
  { id: CLUSTER_TAB_IDS.templatesProject, title: t('Templates project') },
  { id: CLUSTER_TAB_IDS.vmActionsConfirmation, title: t('VirtualMachine actions confirmation') },
  { id: CLUSTER_TAB_IDS.hideYamlTab, title: t('Hide YAML tab') },
  { id: CLUSTER_TAB_IDS.advancedCDROMFeatures, title: t('Advanced CD-ROM features') },
  { id: CLUSTER_TAB_IDS.guestManagement, title: t('Guest management') },
  { id: CLUSTER_TAB_IDS.loadBalance, title: t('Load balance') },
  { id: CLUSTER_TAB_IDS.resourceManagement, title: t('Resource management') },
  { id: CLUSTER_TAB_IDS.persistentReservation, title: t('Persistent reservation') },
];

const getUserTabIds: SearchItemGetter = () => [
  { id: USER_TAB_IDS.sshKeys, title: t('SSH keys') },
  { id: USER_TAB_IDS.permissions, title: t('Permissions') },
  { id: USER_TAB_IDS.gettingStarted, title: t('Getting started') },
];

const getPreviewFeaturesTabIds: SearchItemGetter = () => [
  { id: PREVIEW_FEATURES_TAB_IDS.previewFeatures, title: t('Preview features') },
  {
    id: PREVIEW_FEATURES_TAB_IDS.treeViewFolders,
    title: t('Enable folders in Virtual Machines tree view'),
  },
  {
    id: PREVIEW_FEATURES_TAB_IDS.passtUDNNetwork,
    title: t('Enable Passt binding for primary user-defined networks'),
  },
  {
    id: PREVIEW_FEATURES_TAB_IDS.vmTemplates,
    title: t('Enable native VirtualMachine templates'),
  },
  {
    id: PREVIEW_FEATURES_TAB_IDS.vsockGuestCommands,
    title: t('Enable VSOCK'),
  },
];

const getFeaturesConfigurationTabIds: SearchItemGetter = () => [
  {
    id: FEATURES_CONFIGURATION_TAB_IDS.recommendedVirtualizationFeatures,
    title: t('Recommended virtualization capabilities'),
  },
  { id: FEATURES_CONFIGURATION_TAB_IDS.featureEnablement, title: t('Capability enablement') },
  { id: CLUSTER_TAB_IDS.loadBalance, title: t('Load balance') },
  { id: CLUSTER_TAB_IDS.advancedCDROMFeatures, title: t('Advanced CD-ROM features') },
  { id: CLUSTER_TAB_IDS.persistentReservation, title: t('SCSI persistent reservation') },
  ...getPreviewFeaturesTabIds(),
];

const getRecommendedVirtualizationFeaturesTabIds = (
  layoutVariantId?: InventoryLayoutVariantId,
): SearchItem[] => [
  {
    id: FEATURES_CONFIGURATION_TAB_IDS.recommendedVirtualizationFeatures,
    title:
      layoutVariantId && usesCapabilityInventoryTerminology(layoutVariantId)
        ? t('Recommended capabilities')
        : t('Recommended features'),
  },
  { id: CLUSTER_TAB_IDS.loadBalance, title: t('Load balance') },
];

export const getSettingsSearchItems = (
  layoutMode: SettingsTabsLayoutMode = 'default',
  layoutVariantId?: InventoryLayoutVariantId,
): SearchItemWithTab[] => {
  const tabsIds: { [key: string]: SearchItem[] } = (() => {
    if (layoutMode === 'features-configuration') {
      return {
        cluster: getClusterTabIds().filter(
          (item) =>
            item.id !== CLUSTER_TAB_IDS.virtualizationFeatures &&
            item.id !== CLUSTER_TAB_IDS.loadBalance &&
            item.id !== CLUSTER_TAB_IDS.advancedCDROMFeatures &&
            item.id !== CLUSTER_TAB_IDS.persistentReservation,
        ),
        'features-configuration': getFeaturesConfigurationTabIds(),
        user: getUserTabIds(),
      };
    }

    if (layoutMode === 'recommended-virtualization-features') {
      return {
        cluster: getClusterTabIds().filter(
          (item) =>
            item.id !== CLUSTER_TAB_IDS.virtualizationFeatures &&
            item.id !== CLUSTER_TAB_IDS.loadBalance,
        ),
        features: getPreviewFeaturesTabIds(),
        'recommended-virtualization-features':
          getRecommendedVirtualizationFeaturesTabIds(layoutVariantId),
        user: getUserTabIds(),
      };
    }

    return {
      cluster: getClusterTabIds(),
      features: getPreviewFeaturesTabIds(),
      user: getUserTabIds(),
    };
  })();

  return Object.entries(tabsIds)
    .map(([tab, value]) => value.map((element) => ({ element, tab })))
    .flat()
    .sort((a, b) => a.element.title.localeCompare(b.element.title));
};

export const SEARCH_ITEMS: SearchItemWithTab[] = getSettingsSearchItems('default');

export const createSettingsSearchURL = (
  tab: string,
  elementId: string,
  pathname: string,
): string => {
  const settingsPath = VIRTUALIZATION_PATHS.SETTINGS;
  const index = pathname.lastIndexOf(settingsPath);
  const prefix =
    index === -1 ? pathname.substring(0, pathname.lastIndexOf('/') + 1) : pathname.slice(0, index);
  return `${prefix}${settingsPath}/${tab}#${elementId}`;
};

export const isSearchItemChildrenHighlighted = (itemId: string, hash: string): boolean => {
  const childrenIds = SEARCH_ITEM_CHILDREN_TREE[itemId];

  if (!childrenIds) return false;

  return childrenIds.some(
    (id) => idIsHighlighted(id, hash) || isSearchItemChildrenHighlighted(id, hash),
  );
};
