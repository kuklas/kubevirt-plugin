import { idIsHighlighted } from '@kubevirt-utils/components/SearchItem/useIsHighlighted';
import {
  CLUSTER_TAB_IDS,
  FEATURES_CONFIGURATION_TAB_IDS,
  PREVIEW_FEATURES_TAB_IDS,
} from '@settings/search/constants';

export const FEATURES_CONFIGURATION_SUBTAB_KEYS = {
  PREVIEW: 'preview-features',
  RECOMMENDED: 'recommended-virtualization-features',
} as const;

export type FeaturesConfigurationSubtabKey =
  (typeof FEATURES_CONFIGURATION_SUBTAB_KEYS)[keyof typeof FEATURES_CONFIGURATION_SUBTAB_KEYS];

const PREVIEW_SUBTAB_HASH_IDS = [
  PREVIEW_FEATURES_TAB_IDS.previewFeatures,
  PREVIEW_FEATURES_TAB_IDS.treeViewFolders,
  PREVIEW_FEATURES_TAB_IDS.passtUDNNetwork,
  PREVIEW_FEATURES_TAB_IDS.vmTemplates,
  PREVIEW_FEATURES_TAB_IDS.vsockGuestCommands,
];

const RECOMMENDED_SUBTAB_HASH_IDS = [
  FEATURES_CONFIGURATION_TAB_IDS.recommendedVirtualizationFeatures,
  'virt-platform-capability-table',
  CLUSTER_TAB_IDS.loadBalance,
];

export const getFeaturesConfigurationSubtabFromHash = (
  hash: string,
): FeaturesConfigurationSubtabKey => {
  if (RECOMMENDED_SUBTAB_HASH_IDS.some((id) => idIsHighlighted(id, hash))) {
    return FEATURES_CONFIGURATION_SUBTAB_KEYS.RECOMMENDED;
  }

  if (PREVIEW_SUBTAB_HASH_IDS.some((id) => idIsHighlighted(id, hash))) {
    return FEATURES_CONFIGURATION_SUBTAB_KEYS.PREVIEW;
  }

  return FEATURES_CONFIGURATION_SUBTAB_KEYS.PREVIEW;
};
