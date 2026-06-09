import { TFunction } from 'i18next';

export type InventoryTableCopyVariant = 'autopilot' | 'enforcement';

export const getInventoryManagementColumnLabel = (
  copyVariant: InventoryTableCopyVariant,
  t: TFunction,
): string => (copyVariant === 'enforcement' ? t('Configured objects') : t('Autopilot'));

export const getInventoryManagementColumnHelpText = (
  copyVariant: InventoryTableCopyVariant,
  t: TFunction,
): string | undefined =>
  copyVariant === 'enforcement'
    ? t(
        'OpenShift Virtualization maintains and applies recommended settings for configured objects. Custom changes in the cluster are still possible when you need them.',
      )
    : undefined;
