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
  const total = 1;

  if (operatorRow.usingAlternativeSolution) {
    return buildInstallStatusLabel(t('Alternative solution'), 1, total, 'grey', t);
  }

  const statusMap: Record<
    CapabilityInstallStatus,
    { color: InstallStatusLabelDisplay['color']; installed: number; status: string }
  > = {
    degraded: { color: 'red', installed: 0, status: t('Failed') },
    healthy: { color: 'green', installed: 1, status: t('Installed') },
    installing: { color: 'blue', installed: 0, status: t('Installing') },
    missing: { color: 'orange', installed: 0, status: t('Not installed') },
  };

  const { color, installed, status } = statusMap[operatorRow.status];

  return buildInstallStatusLabel(status, installed, total, color, t);
};
