import { TFunction } from 'i18next';

export type InventoryLayoutVariantId =
  | 'capability-cards'
  | 'features-configuration-catalog'
  | 'features-configuration-tab'
  | 'nested-inventory';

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
      'Settings tab with Preview features and Recommended virtualization features subtabs; managed configuration table in the recommended subtab.',
    ),
    id: 'features-configuration-tab',
    label: t('Features configuration tab'),
  },
  {
    description: t(
      'Settings tab with Preview features and Recommended virtualization features subtabs; operator-catalog cards with managed-configuration detail drawer.',
    ),
    id: 'features-configuration-catalog',
    label: t('Features configuration catalog'),
  },
];

export const getInventoryLayoutVariantById = (
  variants: InventoryLayoutVariant[],
  id: InventoryLayoutVariantId,
): InventoryLayoutVariant => variants.find((variant) => variant.id === id) ?? variants[0];
