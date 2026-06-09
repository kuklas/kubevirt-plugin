import { TFunction } from 'i18next';

export type DisconnectedCatalogPreflightItemId =
  | 'apply-cluster-resources'
  | 'confirm-operators-available'
  | 'mirror-catalogs';

export type DisconnectedCatalogPreflightItem = {
  description: string;
  id: DisconnectedCatalogPreflightItemId;
  label: string;
};

export const DISCONNECTED_CATALOG_PREFLIGHT_ITEM_IDS: DisconnectedCatalogPreflightItemId[] = [
  'mirror-catalogs',
  'apply-cluster-resources',
  'confirm-operators-available',
];

export const getDisconnectedCatalogPreflightItems = (
  t: TFunction,
): DisconnectedCatalogPreflightItem[] => [
  {
    description: t(
      'Download the operator bundle image set, then use oc-mirror on a connected bastion to copy catalogs to your private registry.',
    ),
    id: 'mirror-catalogs',
    label: t('Mirror operator catalogs to your private registry'),
  },
  {
    description: t(
      'Apply the generated CatalogSource, ImageDigestMirrorSet, and ImageTagMirrorSet resources to the cluster.',
    ),
    id: 'apply-cluster-resources',
    label: t('Apply catalog and mirror resources to the cluster'),
  },
  {
    description: t(
      'Verify that virtualization operators from the recommended bundle appear in your mirrored catalog before installing from the console.',
    ),
    id: 'confirm-operators-available',
    label: t('Confirm required operators are available in the mirrored catalog'),
  },
];

export const isDisconnectedCatalogPreflightComplete = (
  checkedById: Partial<Record<DisconnectedCatalogPreflightItemId, boolean>>,
): boolean =>
  DISCONNECTED_CATALOG_PREFLIGHT_ITEM_IDS.every((itemId) => Boolean(checkedById[itemId]));
