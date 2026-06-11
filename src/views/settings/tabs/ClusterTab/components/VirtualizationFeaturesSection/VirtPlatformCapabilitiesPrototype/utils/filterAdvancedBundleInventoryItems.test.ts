import { TFunction } from 'i18next';

import { filterAdvancedBundleInventoryItems } from './filterAdvancedBundleInventoryItems';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const baseItem = (
  id: string,
  installStatus: CapabilityInventoryItem['installStatus'],
  title: string,
): CapabilityInventoryItem =>
  ({
    autopilotEnabled: true,
    description: '',
    helpBody: '',
    id,
    installStatus,
    operators: [],
    title,
  } as CapabilityInventoryItem);

describe('filterAdvancedBundleInventoryItems', () => {
  const items = [
    baseItem('load-balancing', 'missing', 'Load balancing'),
    baseItem('local-storage', 'healthy', 'Storage'),
    baseItem('high-availability', 'installing', 'High availability'),
    baseItem('backup-restore', 'degraded', 'Backup'),
  ];

  it('filters by installation status', () => {
    expect(
      filterAdvancedBundleInventoryItems(items, '', 'not-installed', t).map((item) => item.id),
    ).toEqual(['load-balancing']);
    expect(
      filterAdvancedBundleInventoryItems(items, '', 'installed', t).map((item) => item.id),
    ).toEqual(['local-storage']);
    expect(
      filterAdvancedBundleInventoryItems(items, '', 'installing', t).map((item) => item.id),
    ).toEqual(['high-availability']);
    expect(
      filterAdvancedBundleInventoryItems(items, '', 'needs-attention', t).map((item) => item.id),
    ).toEqual(['backup-restore']);
  });

  it('combines search with installation filter', () => {
    expect(
      filterAdvancedBundleInventoryItems(items, 'storage', 'installed', t).map((item) => item.id),
    ).toEqual(['local-storage']);
  });
});
