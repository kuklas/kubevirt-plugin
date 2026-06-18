import { TFunction } from 'i18next';

import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { CapabilityInstallStatus } from './types';

export type OperatorRollupStatusDisplay = {
  text: string;
};

const OPERATOR_ROLLUP_STATUS_LABELS: Record<CapabilityInstallStatus, (t: TFunction) => string> = {
  degraded: (t) => t('Failed'),
  healthy: (t) => t('Ready'),
  installing: (t) => t('Installing'),
  missing: (t) => t('Not installed'),
};

/** Shared operator install/health labels for feature rollup and install-choice picker rows. */
export const getOperatorRollupStatusDisplay = (
  operatorRow: CapabilityOperatorRow,
  t: TFunction,
): OperatorRollupStatusDisplay => {
  if (operatorRow.usingAlternativeSolution) {
    return { text: t('Alternative solution') };
  }

  return { text: OPERATOR_ROLLUP_STATUS_LABELS[operatorRow.status](t) };
};
