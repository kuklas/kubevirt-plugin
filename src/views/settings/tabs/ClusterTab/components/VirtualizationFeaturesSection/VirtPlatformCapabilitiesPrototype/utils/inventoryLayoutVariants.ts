import { TFunction } from 'i18next';

export type InventoryLayoutVariantId = 'capability-cards' | 'nested-inventory';

export const DEFAULT_INVENTORY_LAYOUT_VARIANT_ID: InventoryLayoutVariantId = 'nested-inventory';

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
];

export const getInventoryLayoutVariantById = (
  variants: InventoryLayoutVariant[],
  id: InventoryLayoutVariantId,
): InventoryLayoutVariant => variants.find((variant) => variant.id === id) ?? variants[0];
