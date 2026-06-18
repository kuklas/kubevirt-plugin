import { TFunction } from 'i18next';

import {
  DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
  InventoryLayoutVariantId,
  usesOperatorBundleManagedObjectsPresentation,
  usesOperatorsOnlyInventory,
} from './inventoryLayoutVariants';

export type InventoryTableCopyVariant = 'autopilot' | 'enforcement' | 'operators-only';

export const isOperatorsOnlyCopyVariant = (copyVariant: InventoryTableCopyVariant): boolean =>
  copyVariant === 'operators-only';

export const usesRecommendedConfigurationColumn = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): boolean =>
  copyVariant === 'enforcement' && usesOperatorBundleManagedObjectsPresentation(layoutVariantId);

/** Option 6 feature table: Installed count text + operator/configuration Status column. */
export const usesSplitFeatureStatusLayout = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): boolean => usesRecommendedConfigurationColumn(copyVariant, layoutVariantId);

/** Option 5 feature table: Installed count text + operator-only Status column. */
export const usesSplitOperatorStatusLayout = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): boolean =>
  isOperatorsOnlyCopyVariant(copyVariant) && usesOperatorsOnlyInventory(layoutVariantId);

export const usesSplitInstalledStatusLayout = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): boolean =>
  usesSplitFeatureStatusLayout(copyVariant, layoutVariantId) ||
  usesSplitOperatorStatusLayout(copyVariant, layoutVariantId);

export type FeatureStatusColumnVariant = 'operator-only' | 'status-and-configuration';

export const getFeatureStatusColumnVariant = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): FeatureStatusColumnVariant | null => {
  if (usesSplitFeatureStatusLayout(copyVariant, layoutVariantId)) {
    return 'status-and-configuration';
  }

  if (usesSplitOperatorStatusLayout(copyVariant, layoutVariantId)) {
    return 'operator-only';
  }

  return null;
};

/** Managed feature table: Status + Configuration columns without Installed. */
export const usesStatusConfigurationFeatureColumns = usesSplitFeatureStatusLayout;

export const showsFeatureInstalledColumn = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): boolean => usesSplitOperatorStatusLayout(copyVariant, layoutVariantId);

export const showsFeatureManagementColumn = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): boolean => {
  if (usesRecommendedConfigurationColumn(copyVariant, layoutVariantId)) {
    return false;
  }

  return !isOperatorsOnlyCopyVariant(copyVariant);
};

export const showsOperatorManagementColumn = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): boolean => {
  if (usesRecommendedConfigurationColumn(copyVariant, layoutVariantId)) {
    return true;
  }

  return !isOperatorsOnlyCopyVariant(copyVariant);
};

export const showsManagedObjectsColumn = showsFeatureManagementColumn;

export const showsSecondaryInventoryColumn = showsFeatureManagementColumn;

export const showsOperatorSecondaryInventoryColumn = showsOperatorManagementColumn;

export const getCapabilityTableColumnCount = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): number => {
  if (usesSplitFeatureStatusLayout(copyVariant, layoutVariantId)) {
    return 5;
  }

  if (usesSplitOperatorStatusLayout(copyVariant, layoutVariantId)) {
    return 5;
  }

  return showsFeatureManagementColumn(copyVariant, layoutVariantId) ? 5 : 4;
};

export const getOperatorTableColumnCount = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): number => (showsOperatorManagementColumn(copyVariant, layoutVariantId) ? 8 : 7);

export const getInventoryManagementColumnLabel = (
  copyVariant: InventoryTableCopyVariant,
  t: TFunction,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): string => {
  if (usesRecommendedConfigurationColumn(copyVariant, layoutVariantId)) {
    return t('Recommended configuration');
  }

  return copyVariant === 'enforcement' ? t('Configured objects') : t('Autopilot');
};

export const getInventoryManagementColumnHelpText = (
  copyVariant: InventoryTableCopyVariant,
  t: TFunction,
  layoutVariantId: InventoryLayoutVariantId = DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
): string | undefined => {
  if (usesRecommendedConfigurationColumn(copyVariant, layoutVariantId)) {
    return t(
      'OpenShift Virtualization maintains and applies recommended settings. Status shows how many settings are applied or out of sync with the recommendation.',
    );
  }

  return copyVariant === 'enforcement'
    ? t(
        'OpenShift Virtualization maintains and applies recommended settings for configured objects. Custom changes in the cluster are still possible when you need them.',
      )
    : undefined;
};
