import { TFunction } from 'i18next';

import {
  InventoryLayoutVariantId,
  usesRecommendedFeaturesTabLayout,
} from './inventoryLayoutVariants';

export const getRecommendedInventoryTitle = (
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): string =>
  usesRecommendedFeaturesTabLayout(layoutVariantId)
    ? t('Recommended features')
    : t('Recommended virtualization capabilities');
