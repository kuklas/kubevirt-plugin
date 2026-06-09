import { getCapabilityManagedOperatorCounts } from './getCapabilityManagedOperatorCounts';
import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { CapabilityInventoryItem } from './types';

const capability = {
  autopilotEnabled: true,
  id: 'high-availability',
  operators: ['node-healthcheck-operator', 'fence-agents-remediation'],
} as CapabilityInventoryItem;

const operatorRows: CapabilityOperatorRow[] = [
  {
    label: 'Node Health Check Operator',
    operatorName: 'node-healthcheck-operator',
    status: 'healthy',
    usingAlternativeSolution: false,
  },
  {
    label: 'Fence Agents Remediation Operator',
    operatorName: 'fence-agents-remediation',
    status: 'healthy',
    usingAlternativeSolution: false,
  },
];

describe('getCapabilityManagedOperatorCounts', () => {
  it('returns full management when all installed operators are managed', () => {
    expect(getCapabilityManagedOperatorCounts(capability, operatorRows)).toEqual({
      managedCount: 2,
      totalCount: 2,
    });
  });

  it('returns partial management when an operator is opted out', () => {
    expect(
      getCapabilityManagedOperatorCounts(capability, operatorRows, {
        'fence-agents-remediation': true,
      }),
    ).toEqual({
      managedCount: 1,
      totalCount: 2,
    });
  });

  it('counts only installed operators toward the total', () => {
    expect(
      getCapabilityManagedOperatorCounts(capability, [
        operatorRows[0],
        { ...operatorRows[1], status: 'missing' },
      ]),
    ).toEqual({
      managedCount: 1,
      totalCount: 1,
    });
  });
});
