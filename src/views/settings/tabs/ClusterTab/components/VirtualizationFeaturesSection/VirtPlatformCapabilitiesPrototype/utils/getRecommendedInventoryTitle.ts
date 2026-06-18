import { TFunction } from 'i18next';

import { usesCapabilityInventoryTerminology } from './getInventoryCapabilityTerminology';
import {
  InventoryLayoutVariantId,
  usesRecommendedFeaturesTabLayout,
} from './inventoryLayoutVariants';

export const getRecommendedInventoryTitle = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string => {
  if (usesCapabilityInventoryTerminology(layoutVariantId)) {
    return t('Recommended capabilities');
  }

  if (usesRecommendedFeaturesTabLayout(layoutVariantId)) {
    return t('Recommended features');
  }

  return t('Recommended virtualization capabilities');
};

export const getRecommendedInventoryPopoverBody = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string => {
  if (usesCapabilityInventoryTerminology(layoutVariantId)) {
    return t('Recommended capabilities are based on the Assisted Installer virtualization bundle.');
  }

  if (usesRecommendedFeaturesTabLayout(layoutVariantId)) {
    return t('Recommended features are based on the Assisted Installer virtualization bundle.');
  }

  return t('Recommended capabilities are based on the Assisted Installer virtualization bundle.');
};
