import { TFunction } from 'i18next';

import {
  InventoryLayoutVariantId,
  usesOperatorBundleInstallChoiceManagedInventory,
} from './inventoryLayoutVariants';

export const usesCapabilityInventoryTerminology = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean => usesOperatorBundleInstallChoiceManagedInventory(layoutVariantId);

export const getInventoryNameColumnLabel = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId) ? t('Capabilities') : t('Features');

export const getNoMatchingInventoryMessage = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('No matching capabilities or operators')
    : t('No matching features or operators');

export const getSearchFeaturesOperatorsLabel = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('Search capabilities and operators')
    : t('Search features and operators');

export const getInventoryItemCountLabel = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
  count: number,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('{{count}} capabilities', { count })
    : t('{{count}} features', { count });

export const getInstallVirtualizationTitle = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('Install virtualization capabilities')
    : t('Install virtualization features');

export const getCustomBundleSelectionDescription = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('Pick individual capabilities and operators to install.')
    : t('Pick individual features and operators to install.');

export const getLearnMoreAboutIncludedItemsLabel = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('Learn more about included capabilities')
    : t('Learn more about included features');

export const getRecommendedBundleDescription = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t(
        'Installs the Virtualization bundle with capabilities to support VM workloads, high availability, networking, and migration.',
      )
    : t(
        'Installs the Virtualization bundle with features to support VM workloads, high availability, networking, and migration.',
      );

export const getViewDetailsForItemLabel = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
  title: string,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('View details for {{capability}}', { capability: title })
    : t('View details for {{feature}}', { feature: title });

export const getSelectItemLabel = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
  title: string,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('Select {{capability}}', { capability: title })
    : t('Select {{feature}}', { feature: title });

export const getRecommendedSettingsForItemTitle = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
  title: string,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('Recommended settings for {{capability}}', { capability: title })
    : t('Recommended settings for {{feature}}', { feature: title });

export const getNoRecommendedSettingsForItemMessage = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('No recommended settings for this capability.')
    : t('No recommended settings for this feature.');

export const getReviewRecommendedSettingsIntro = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t(
        'Review the recommended settings for this capability. Accept to switch to recommended configuration, or ignore to keep your manual configuration.',
      )
    : t(
        'Review the recommended settings for this feature. Accept to switch to recommended configuration, or ignore to keep your manual configuration.',
      );

export const getManagedObjectAlignedTooltip = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('This setting matches the recommended configuration for this capability.')
    : t('This setting matches the recommended configuration for this feature.');

export const getOperatorStatusColumnIntro = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t(
        'Shows whether required operators for this capability are installed and ready. Install progress is shown in the Installed column when operators are still missing.',
      )
    : t(
        'Shows whether required operators for this feature are installed and ready. Install progress is shown in the Installed column when operators are still missing.',
      );

export const getOperatorStatusReadyDescription = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('All required operators are installed and ready for this capability.')
    : t('All required operators are installed and ready for this feature.');

export const getOperatorStatusFailedDescription = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('One or more operators failed or are degraded. Expand the capability for details.')
    : t('One or more operators failed or are degraded. Expand the feature for details.');

export const getEcosystemStatusColumnIntro = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t(
        'Shows operator install status for this capability, using the same phases as Installed Operators in Ecosystem.',
      )
    : t(
        'Shows operator install status for this feature, using the same phases as Installed Operators in Ecosystem.',
      );

export const getEcosystemStatusSucceededDescription = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('All required operators are installed successfully for this capability.')
    : t('All required operators are installed successfully for this feature.');

export const getEcosystemStatusFailedDescription = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesCapabilityInventoryTerminology(layoutVariantId)
    ? t('One or more operators failed or are degraded. Expand the capability for details.')
    : t('One or more operators failed or are degraded. Expand the feature for details.');
