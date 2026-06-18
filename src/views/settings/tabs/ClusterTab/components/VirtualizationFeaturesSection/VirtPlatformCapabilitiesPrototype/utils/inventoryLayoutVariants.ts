import { TFunction } from 'i18next';

export type InventoryLayoutVariantId =
  | 'capability-cards'
  | 'features-configuration-catalog'
  | 'features-configuration-tab'
  | 'nested-inventory'
  | 'operator-bundle-catalog'
  | 'operator-bundle-install-choice-managed'
  | 'operator-bundle-install-choice'
  | 'operator-bundle-managed'
  | 'operator-bundle';

export const DEFAULT_INVENTORY_LAYOUT_VARIANT_ID: InventoryLayoutVariantId = 'nested-inventory';

export const FEATURES_CONFIGURATION_TAB_LAYOUT_VARIANT_ID: InventoryLayoutVariantId =
  'features-configuration-tab';

export const FEATURES_CONFIGURATION_CATALOG_LAYOUT_VARIANT_ID: InventoryLayoutVariantId =
  'features-configuration-catalog';

export const isFeaturesConfigurationTabLayout = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean =>
  layoutVariantId === FEATURES_CONFIGURATION_TAB_LAYOUT_VARIANT_ID ||
  layoutVariantId === FEATURES_CONFIGURATION_CATALOG_LAYOUT_VARIANT_ID;

export const usesCapabilityCatalogInventory = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean => layoutVariantId === FEATURES_CONFIGURATION_CATALOG_LAYOUT_VARIANT_ID;

export const usesManagedConfigurationInventory = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean =>
  layoutVariantId === 'capability-cards' ||
  layoutVariantId === FEATURES_CONFIGURATION_TAB_LAYOUT_VARIANT_ID;

export const usesOperatorsOnlyInventory = (layoutVariantId: InventoryLayoutVariantId): boolean =>
  layoutVariantId === 'operator-bundle' || layoutVariantId === 'operator-bundle-catalog';

export const usesOperatorsOnlyManagedInventory = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean => layoutVariantId === 'operator-bundle';

export const usesOperatorsOnlyCatalogInventory = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean => layoutVariantId === 'operator-bundle-catalog';

export const usesOperatorBundleInstallChoiceManagedInventory = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean => layoutVariantId === 'operator-bundle-install-choice-managed';

export const usesOperatorBundleInstallChoiceInventory = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean =>
  layoutVariantId === 'operator-bundle-install-choice' ||
  usesOperatorBundleInstallChoiceManagedInventory(layoutVariantId);

export const isInstallChoiceCustomOperatorPicker = (
  layoutVariantId: InventoryLayoutVariantId,
  showBundleSelection: boolean,
): boolean => showBundleSelection && usesOperatorBundleInstallChoiceInventory(layoutVariantId);

export const usesOperatorBundleManagedInventory = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean => layoutVariantId === 'operator-bundle-managed';

export const usesOperatorBundleManagedObjectsPresentation = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean =>
  usesOperatorBundleManagedInventory(layoutVariantId) ||
  usesOperatorBundleInstallChoiceManagedInventory(layoutVariantId);

export const hidesStopManagingActions = (layoutVariantId: InventoryLayoutVariantId): boolean =>
  usesOperatorBundleManagedInventory(layoutVariantId);

export const usesRecommendedFeaturesTabLayout = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean =>
  usesOperatorsOnlyInventory(layoutVariantId) ||
  usesOperatorBundleManagedInventory(layoutVariantId) ||
  usesOperatorBundleInstallChoiceInventory(layoutVariantId);

export const usesInstallAllMissingPresentation = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean =>
  usesManagedConfigurationInventory(layoutVariantId) ||
  usesCapabilityCatalogInventory(layoutVariantId) ||
  usesRecommendedFeaturesTabLayout(layoutVariantId);

export type SettingsTabsLayoutMode =
  | 'default'
  | 'features-configuration'
  | 'recommended-virtualization-features';

export const getSettingsTabsLayoutMode = (
  layoutVariantId: InventoryLayoutVariantId,
): SettingsTabsLayoutMode => {
  if (isFeaturesConfigurationTabLayout(layoutVariantId)) {
    return 'features-configuration';
  }

  if (usesRecommendedFeaturesTabLayout(layoutVariantId)) {
    return 'recommended-virtualization-features';
  }

  return 'default';
};

export const hidesClusterVirtualizationFeaturesSection = (
  layoutVariantId: InventoryLayoutVariantId,
): boolean =>
  isFeaturesConfigurationTabLayout(layoutVariantId) ||
  usesRecommendedFeaturesTabLayout(layoutVariantId);

export type InventoryLayoutVariant = {
  description: string;
  id: InventoryLayoutVariantId;
  label: string;
};

export const getInventoryLayoutVariants = (t: TFunction): InventoryLayoutVariant[] => [
  {
    description: t(
      'Table with recommended installation, expandable operators, and configured objects.',
    ),
    id: 'nested-inventory',
    label: t('Nested inventory'),
  },
  {
    description: t(
      'Table with configured objects on install, managed configuration, and expandable object details.',
    ),
    id: 'capability-cards',
    label: t('Managed configuration'),
  },
  {
    description: t(
      'Settings tab with Preview features and Recommended virtualization capabilities subtabs; managed configuration table in the recommended subtab.',
    ),
    id: 'features-configuration-tab',
    label: t('Capabilities configuration tab'),
  },
  {
    description: t(
      'Settings tab with Preview features and Recommended virtualization capabilities subtabs; operator-catalog cards with managed-configuration detail drawer.',
    ),
    id: 'features-configuration-catalog',
    label: t('Capabilities configuration catalog'),
  },
  {
    description: t(
      'Recommended features settings tab with Preview features; operator install table without configured objects or managed configuration.',
    ),
    id: 'operator-bundle',
    label: t('Operator bundle'),
  },
  {
    description: t(
      'Recommended features settings tab with Preview features; ecosystem software-catalog with feature sidebar and operator cards.',
    ),
    id: 'operator-bundle-catalog',
    label: t('Operator bundle catalog'),
  },
  {
    description: t(
      'Recommended features settings tab with Preview features; radio to choose Virtualization bundle or custom feature and operator picker.',
    ),
    id: 'operator-bundle-install-choice',
    label: t('Operator bundle install choice'),
  },
  {
    description: t(
      'Recommended features settings tab with Preview features; install choice with configured objects and managed configuration in the custom selection table.',
    ),
    id: 'operator-bundle-install-choice-managed',
    label: t('Operator bundle install choice with managed objects'),
  },
  {
    description: t(
      'Recommended features settings tab with Preview features; operator install table with configured objects and managed configuration on expand.',
    ),
    id: 'operator-bundle-managed',
    label: t('Operator bundle with managed objects'),
  },
];

export const getInventoryLayoutVariantById = (
  variants: InventoryLayoutVariant[],
  id: InventoryLayoutVariantId,
): InventoryLayoutVariant => variants.find((variant) => variant.id === id) ?? variants[0];
