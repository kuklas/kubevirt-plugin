import { TFunction } from 'i18next';

import { CapabilityOperatorOverview, CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import {
  getCapabilityInstallLabelDisplay,
  getOperatorInstallLabelDisplay,
} from './getInstallStatusLabelDisplay';

const t = ((key: string, options?: { installed?: number; status?: string; total?: number }) => {
  if (options?.status) {
    return `${options.status} (${options.installed}/${options.total})`;
  }

  return key;
}) as TFunction;

describe('getInstallStatusLabelDisplay', () => {
  it('formats feature install labels with counts at the end', () => {
    const overview: CapabilityOperatorOverview = {
      alternativeCount: 0,
      failedCount: 0,
      installedCount: 1,
      installingCount: 0,
      missingCount: 1,
      status: 'missing',
      totalCount: 2,
    };

    expect(getCapabilityInstallLabelDisplay(overview, t).text).toBe('Installed (1/2)');
  });

  it('formats operator install labels with counts at the end', () => {
    const operatorRow = {
      label: 'Node health check',
      operatorName: 'node-healthcheck-operator',
      status: 'missing',
      usingAlternativeSolution: false,
    } as CapabilityOperatorRow;

    expect(getOperatorInstallLabelDisplay(operatorRow, t).text).toBe('Not installed (0/1)');
  });
});
