import { TFunction } from 'i18next';

import { LabelProps } from '@patternfly/react-core';

import { CapabilityInventoryItem } from './types';

export type CapabilityCatalogBadge = {
  color: LabelProps['color'];
  text: string;
};

export const getCapabilityCatalogBadge = (
  capability: CapabilityInventoryItem,
  t: TFunction,
): CapabilityCatalogBadge => {
  if (capability.installStatus === 'healthy' && capability.autopilotEnabled) {
    return { color: 'blue', text: t('Included') };
  }

  if (capability.installStatus === 'healthy' && !capability.autopilotEnabled) {
    return { color: 'grey', text: t('Manual control') };
  }

  const statusMap: Record<CapabilityInventoryItem['installStatus'], CapabilityCatalogBadge> = {
    degraded: { color: 'red', text: t('Failed') },
    healthy: { color: 'green', text: t('Installed') },
    installing: { color: 'blue', text: t('Installing') },
    missing: { color: 'orange', text: t('Not installed') },
  };

  return statusMap[capability.installStatus];
};
