import { TFunction } from 'i18next';

import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { getOperatorRollupStatusDisplay } from './getOperatorRollupStatusDisplay';

const t = ((key: string) => key) as TFunction;

const operatorRow = (overrides: Partial<CapabilityOperatorRow> = {}): CapabilityOperatorRow => ({
  label: 'OADP Operator',
  operatorName: 'oadp-operator',
  status: 'healthy',
  usingAlternativeSolution: false,
  ...overrides,
});

describe('getOperatorRollupStatusDisplay', () => {
  it('maps operator install states to rollup labels', () => {
    expect(getOperatorRollupStatusDisplay(operatorRow(), t).text).toBe('Ready');
    expect(getOperatorRollupStatusDisplay(operatorRow({ status: 'missing' }), t).text).toBe(
      'Not installed',
    );
    expect(getOperatorRollupStatusDisplay(operatorRow({ status: 'installing' }), t).text).toBe(
      'Installing',
    );
    expect(getOperatorRollupStatusDisplay(operatorRow({ status: 'degraded' }), t).text).toBe(
      'Failed',
    );
  });
});
