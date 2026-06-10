import {
  filterCapabilityOperatorCatalogByInstallStatus,
  getMissingOperatorsFromCatalogEntries,
  isOperatorCatalogEntryInstalled,
} from './capabilityOperatorCatalogEntries';
import { CapabilityOperatorCatalogEntry } from './capabilityOperatorCatalogEntries';
import { CapabilityInventoryItem } from './types';

const capability = {
  id: 'load-balancing',
  operators: ['cluster-kube-descheduler-operator', 'metallb-operator'],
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

describe('isOperatorCatalogEntryInstalled', () => {
  it('returns true for healthy operators', () => {
    expect(isOperatorCatalogEntryInstalled(buildEntry('metallb-operator', 'healthy'))).toBe(true);
  });

  it('returns false for missing operators and alternative solutions', () => {
    expect(isOperatorCatalogEntryInstalled(buildEntry('metallb-operator', 'missing'))).toBe(false);
    expect(isOperatorCatalogEntryInstalled(buildEntry('mtv-operator', 'healthy', true))).toBe(
      false,
    );
  });
});

describe('filterCapabilityOperatorCatalogByInstallStatus', () => {
  const entries = [
    buildEntry('cluster-kube-descheduler-operator', 'healthy'),
    buildEntry('metallb-operator', 'missing'),
    buildEntry('mtv-operator', 'installing'),
  ];

  it('returns all entries when filter is all', () => {
    expect(filterCapabilityOperatorCatalogByInstallStatus(entries, 'all')).toEqual(entries);
  });

  it('returns only installed entries', () => {
    expect(filterCapabilityOperatorCatalogByInstallStatus(entries, 'installed')).toEqual([
      buildEntry('cluster-kube-descheduler-operator', 'healthy'),
      buildEntry('mtv-operator', 'installing'),
    ]);
  });

  it('returns only not installed entries', () => {
    expect(filterCapabilityOperatorCatalogByInstallStatus(entries, 'not-installed')).toEqual([
      buildEntry('metallb-operator', 'missing'),
    ]);
  });
});

describe('getMissingOperatorsFromCatalogEntries', () => {
  it('returns only missing operators that are not alternative solutions', () => {
    const entries = [
      buildEntry('cluster-kube-descheduler-operator', 'healthy'),
      buildEntry('metallb-operator', 'missing'),
      buildEntry('mtv-operator', 'missing', true),
    ];

    expect(getMissingOperatorsFromCatalogEntries(entries)).toEqual(['metallb-operator']);
  });

  it('deduplicates operators in the filtered list', () => {
    const entries = [
      buildEntry('metallb-operator', 'missing'),
      buildEntry('metallb-operator', 'missing'),
    ];

    expect(getMissingOperatorsFromCatalogEntries(entries)).toEqual(['metallb-operator']);
  });
});
