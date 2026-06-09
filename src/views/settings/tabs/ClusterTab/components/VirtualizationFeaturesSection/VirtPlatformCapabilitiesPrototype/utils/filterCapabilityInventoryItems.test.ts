import { TFunction } from 'i18next';

import {
  filterCapabilityInventoryItems,
  filterCapabilityOperatorRows,
} from './filterCapabilityInventoryItems';
import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const buildItem = (
  id: CapabilityInventoryItem['id'],
  title: string,
  operators: CapabilityInventoryItem['operators'] = [],
): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id,
  installStatus: 'healthy',
  operators,
  title,
});

const buildOperatorRow = (
  operatorName: CapabilityOperatorRow['operatorName'],
  label: string,
): CapabilityOperatorRow => ({
  label,
  operatorName,
  status: 'healthy',
  usingAlternativeSolution: false,
});

describe('filterCapabilityInventoryItems', () => {
  const items = [
    buildItem('high-availability', 'High availability'),
    buildItem('load-balancing', 'Load balancing', [
      'cluster-kube-descheduler-operator',
      'metallb-operator',
    ]),
    buildItem('vm-migration', 'Migrate VMs to OpenShift', ['mtv-operator']),
  ];

  it('returns all items when search is empty', () => {
    expect(filterCapabilityInventoryItems(items, '', t)).toHaveLength(3);
  });

  it('filters by feature title', () => {
    expect(filterCapabilityInventoryItems(items, 'migration', t)).toEqual([items[2]]);
  });

  it('filters by operator catalog label', () => {
    expect(filterCapabilityInventoryItems(items, 'metallb', t)).toEqual([items[1]]);
  });

  it('filters by operator package name', () => {
    expect(filterCapabilityInventoryItems(items, 'descheduler-operator', t)).toEqual([items[1]]);
  });
});

describe('filterCapabilityOperatorRows', () => {
  const capability = buildItem('load-balancing', 'Load balancing', [
    'cluster-kube-descheduler-operator',
    'metallb-operator',
  ]);
  const operatorRows = [
    buildOperatorRow('cluster-kube-descheduler-operator', 'Descheduler'),
    buildOperatorRow('metallb-operator', 'MetalLB'),
  ];

  it('returns all operator rows when search is empty', () => {
    expect(filterCapabilityOperatorRows(operatorRows, capability, '')).toEqual(operatorRows);
  });

  it('filters operator rows by operator label', () => {
    expect(filterCapabilityOperatorRows(operatorRows, capability, 'metallb')).toEqual([
      operatorRows[1],
    ]);
  });

  it('returns all operator rows when the feature title matches', () => {
    expect(filterCapabilityOperatorRows(operatorRows, capability, 'load balancing')).toEqual(
      operatorRows,
    );
  });
});
