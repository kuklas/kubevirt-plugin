import { CapabilityOperatorCatalogEntry } from './capabilityOperatorCatalogEntries';
import {
  filterCapabilityOperatorCatalogByStatus,
  getOperatorCatalogEntryStatusFilter,
} from './getOperatorCatalogEntryStatusFilter';
import { CapabilityInventoryItem } from './types';

const capability = {
  id: 'load-balancing',
  operators: ['cluster-kube-descheduler-operator'],
} as CapabilityInventoryItem;

const buildEntry = (
  operatorName: CapabilityOperatorCatalogEntry['operatorRow']['operatorName'],
  status: CapabilityOperatorCatalogEntry['operatorRow']['status'],
  usingAlternativeSolution = false,
): CapabilityOperatorCatalogEntry => ({
  capability,
  operatorRow: {
    label: operatorName,
    operatorName,
    status,
    usingAlternativeSolution,
  },
});

describe('getOperatorCatalogEntryStatusFilter', () => {
  it('returns install and alternative statuses before lifecycle', () => {
    expect(
      getOperatorCatalogEntryStatusFilter({
        entry: buildEntry('metallb-operator', 'missing'),
        isLiveScenario: false,
      }),
    ).toBe('not-installed');

    expect(
      getOperatorCatalogEntryStatusFilter({
        entry: buildEntry('mtv-operator', 'installing'),
        isLiveScenario: false,
      }),
    ).toBe('installing');

    expect(
      getOperatorCatalogEntryStatusFilter({
        entry: buildEntry('mtv-operator', 'degraded'),
        isLiveScenario: false,
      }),
    ).toBe('failed');

    expect(
      getOperatorCatalogEntryStatusFilter({
        entry: buildEntry('mtv-operator', 'healthy', true),
        isLiveScenario: false,
      }),
    ).toBe('alternative-solution');
  });

  it('returns lifecycle statuses for healthy operators in demo scenario', () => {
    expect(
      getOperatorCatalogEntryStatusFilter({
        entry: buildEntry('cluster-kube-descheduler-operator', 'healthy'),
        isLiveScenario: false,
      }),
    ).toBe('update-available');

    expect(
      getOperatorCatalogEntryStatusFilter({
        entry: buildEntry('kubernetes-nmstate-operator', 'healthy'),
        isLiveScenario: false,
      }),
    ).toBe('up-to-date');
  });
});

describe('filterCapabilityOperatorCatalogByStatus', () => {
  const entries = [
    buildEntry('cluster-kube-descheduler-operator', 'healthy'),
    buildEntry('kubernetes-nmstate-operator', 'healthy'),
    buildEntry('metallb-operator', 'missing'),
    buildEntry('mtv-operator', 'installing'),
  ];

  it('returns all entries when filter is all', () => {
    expect(filterCapabilityOperatorCatalogByStatus(entries, 'all', false)).toEqual(entries);
  });

  it('filters entries by status category', () => {
    expect(filterCapabilityOperatorCatalogByStatus(entries, 'update-available', false)).toEqual([
      buildEntry('cluster-kube-descheduler-operator', 'healthy'),
    ]);
    expect(filterCapabilityOperatorCatalogByStatus(entries, 'up-to-date', false)).toEqual([
      buildEntry('kubernetes-nmstate-operator', 'healthy'),
    ]);
    expect(filterCapabilityOperatorCatalogByStatus(entries, 'not-installed', false)).toEqual([
      buildEntry('metallb-operator', 'missing'),
    ]);
  });
});
