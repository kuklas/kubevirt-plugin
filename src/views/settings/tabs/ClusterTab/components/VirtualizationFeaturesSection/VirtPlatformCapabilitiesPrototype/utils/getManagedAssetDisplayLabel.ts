import { TFunction } from 'i18next';

const MANAGED_ASSET_DISPLAY_LABELS: Record<string, string> = {
  'descheduler-loadaware': 'Workload balancing policy',
  'node-health-check': 'Node health check',
  'numa-topology': 'NUMA topology settings',
  'numaresources-operator': 'NUMA Resources operator settings',
};

export const getManagedAssetDisplayLabel = (assetId: string, t: TFunction): string =>
  MANAGED_ASSET_DISPLAY_LABELS[assetId] ? t(MANAGED_ASSET_DISPLAY_LABELS[assetId]) : assetId;
