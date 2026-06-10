import { TFunction } from 'i18next';

import { SortByDirection } from '@patternfly/react-table';

import { sortCapabilityInventoryItems } from './sortCapabilityInventoryItems';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const buildItem = (
  id: CapabilityInventoryItem['id'],
  title: string,
  installStatus: CapabilityInventoryItem['installStatus'],
): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id,
  installStatus,
  operators: [],
  title,
});

describe('sortCapabilityInventoryItems', () => {
  const items = [
    buildItem('vm-migration', 'Migrate VMs', 'healthy'),
    buildItem('backup-restore', 'Backup and recovery', 'missing'),
    buildItem('host-network', 'Host network management', 'installing'),
  ];

  it('sorts features by title ascending', () => {
    const sorted = sortCapabilityInventoryItems(
      items,
      'title',
      SortByDirection.asc,
      'enforcement',
      true,
      'nested-inventory',
      t,
    );

    expect(sorted.map((item) => item.title)).toEqual([
      'Backup and recovery',
      'Host network management',
      'Migrate VMs',
    ]);
  });

  it('sorts installed column by install status rank', () => {
    const sorted = sortCapabilityInventoryItems(
      items,
      'installed',
      SortByDirection.asc,
      'enforcement',
      true,
      'nested-inventory',
      t,
    );

    expect(sorted.map((item) => item.installStatus)).toEqual(['missing', 'installing', 'healthy']);
  });
});
