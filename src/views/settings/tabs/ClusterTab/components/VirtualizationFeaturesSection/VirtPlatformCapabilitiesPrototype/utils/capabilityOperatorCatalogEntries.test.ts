import { getMissingOperatorsFromCatalogEntries } from './capabilityOperatorCatalogEntries';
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
