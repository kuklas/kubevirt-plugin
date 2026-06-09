import { TFunction } from 'i18next';

import { LabelProps } from '@patternfly/react-core';

import { CapabilityOperatorOverview, CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { CapabilityInstallStatus } from './types';

export type InstallStatusLabelDisplay = {
  color: LabelProps['color'];
  text: string;
};

const buildInstallStatusLabel = (
  status: string,
  installed: number,
  total: number,
  color: InstallStatusLabelDisplay['color'],
  t: TFunction,
): InstallStatusLabelDisplay => ({
  color,
  text: t('{{status}} ({{installed}}/{{total}})', { installed, status, total }),
});

export const getCapabilityInstallLabelDisplay = (
  overview: CapabilityOperatorOverview,
  t: TFunction,
): InstallStatusLabelDisplay => {
  const installed = overview.installedCount + overview.alternativeCount;
  const { totalCount } = overview;

  if (overview.failedCount > 0) {
    return buildInstallStatusLabel(t('Failed'), installed, totalCount, 'red', t);
  }

  if (overview.installingCount > 0) {
    return buildInstallStatusLabel(t('Installing'), installed, totalCount, 'blue', t);
  }

  if (installed === 0) {
    return buildInstallStatusLabel(t('Not installed'), 0, totalCount, 'orange', t);
  }

  if (installed === totalCount) {
    return buildInstallStatusLabel(t('Installed'), installed, totalCount, 'green', t);
  }

  return buildInstallStatusLabel(t('Installed'), installed, totalCount, 'orange', t);
};

export const getOperatorInstallLabelDisplay = (
  operatorRow: CapabilityOperatorRow,
  t: TFunction,
): InstallStatusLabelDisplay => {
  if (operatorRow.usingAlternativeSolution) {
    return { color: 'grey', text: t('Alternative solution') };
  }

  const statusMap: Record<
    CapabilityInstallStatus,
    { color: InstallStatusLabelDisplay['color']; text: string }
  > = {
    degraded: { color: 'red', text: t('Failed') },
    healthy: { color: 'green', text: t('Installed') },
    installing: { color: 'blue', text: t('Installing') },
    missing: { color: 'orange', text: t('Not installed') },
  };

  return statusMap[operatorRow.status];
};
