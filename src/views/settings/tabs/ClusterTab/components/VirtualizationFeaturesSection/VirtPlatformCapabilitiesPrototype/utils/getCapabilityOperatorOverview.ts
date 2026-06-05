import { TFunction } from 'i18next';

import { InstallState } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';
import { getOperatorCatalogLabel } from './getOperatorCatalogLabel';
import { getOperatorInstallStatus } from './getOperatorInstallStatus';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

export type CapabilityOperatorOverview = {
  failedCount: number;
  installedCount: number;
  installingCount: number;
  missingCount: number;
  status: CapabilityInstallStatus;
  totalCount: number;
};

const mapInstallState = (installState?: InstallState): CapabilityInstallStatus => {
  switch (installState) {
    case InstallState.INSTALLED:
      return 'healthy';
    case InstallState.NOT_INSTALLED:
      return 'missing';
    case InstallState.INSTALLING:
      return 'installing';
    case InstallState.FAILED:
      return 'degraded';
    default:
      return 'missing';
  }
};

const aggregateStatusFromCounts = (
  overview: Omit<CapabilityOperatorOverview, 'status'>,
): CapabilityInstallStatus => {
  if (overview.missingCount > 0) {
    return 'missing';
  }
  if (overview.installingCount > 0) {
    return 'installing';
  }
  if (overview.failedCount > 0) {
    return 'degraded';
  }
  if (overview.installedCount === overview.totalCount && overview.totalCount > 0) {
    return 'healthy';
  }
  return 'missing';
};

export const getCapabilityOperatorOverview = (
  capability: CapabilityInventoryItem,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
): CapabilityOperatorOverview => {
  const operators = filterBundleOperatorNames(capability.operators);
  const totalCount = operators.length;

  if (!isLiveScenario || !operatorDetailsMap) {
    const installedCount = capability.installStatus === 'healthy' ? totalCount : 0;
    const missingCount = capability.installStatus === 'missing' ? totalCount : 0;
    const installingCount = capability.installStatus === 'installing' ? totalCount : 0;
    const failedCount = capability.installStatus === 'degraded' ? totalCount : 0;

    return {
      failedCount,
      installedCount,
      installingCount,
      missingCount,
      status: capability.installStatus,
      totalCount,
    };
  }

  const counts = operators.reduce(
    (acc, operatorName) => {
      const status = mapInstallState(operatorDetailsMap[operatorName]?.installState);
      if (status === 'healthy') {
        acc.installedCount += 1;
      } else if (status === 'missing') {
        acc.missingCount += 1;
      } else if (status === 'installing') {
        acc.installingCount += 1;
      } else if (status === 'degraded') {
        acc.failedCount += 1;
      }
      return acc;
    },
    { failedCount: 0, installedCount: 0, installingCount: 0, missingCount: 0 },
  );

  return {
    ...counts,
    status: aggregateStatusFromCounts({ ...counts, totalCount }),
    totalCount,
  };
};

const formatOperatorList = (
  operatorNames: VirtualizationFeatureOperators[],
  t: TFunction,
): string => operatorNames.map((name) => getOperatorCatalogLabel(name, t)).join(', ');

export const getCapabilityOperatorOverviewSummary = (
  capability: CapabilityInventoryItem,
  overview: CapabilityOperatorOverview,
  t: TFunction,
): string => {
  const operators = filterBundleOperatorNames(capability.operators);

  if (overview.totalCount <= 1) {
    switch (overview.status) {
      case 'degraded':
        return t('The operator for this feature failed to install or is not healthy.');
      case 'installing':
        return t('The operator for this feature is installing.');
      case 'missing':
        return t('The operator for this feature is not installed.');
      case 'healthy':
        return t('The operator for this feature is installed.');
      default:
        return '';
    }
  }

  if (overview.status === 'healthy') {
    return t('All {{count}} operators for this feature are installed: {{operators}}.', {
      count: overview.totalCount,
      operators: formatOperatorList(operators, t),
    });
  }

  if (overview.status === 'missing' && overview.installedCount === 0) {
    return t('{{count}} operators for this feature are not installed: {{operators}}.', {
      count: overview.totalCount,
      operators: formatOperatorList(operators, t),
    });
  }

  if (overview.status === 'installing' && overview.installingCount === overview.totalCount) {
    return t('{{count}} operators for this feature are installing: {{operators}}.', {
      count: overview.totalCount,
      operators: formatOperatorList(operators, t),
    });
  }

  if (overview.status === 'degraded' && overview.failedCount === overview.totalCount) {
    return t('{{count}} operators for this feature failed: {{operators}}.', {
      count: overview.totalCount,
      operators: formatOperatorList(operators, t),
    });
  }

  const parts: string[] = [];

  if (overview.installedCount > 0) {
    parts.push(
      t('{{count}} installed', {
        count: overview.installedCount,
      }),
    );
  }
  if (overview.missingCount > 0) {
    parts.push(
      t('{{count}} not installed', {
        count: overview.missingCount,
      }),
    );
  }
  if (overview.installingCount > 0) {
    parts.push(
      t('{{count}} installing', {
        count: overview.installingCount,
      }),
    );
  }
  if (overview.failedCount > 0) {
    parts.push(
      t('{{count}} failed', {
        count: overview.failedCount,
      }),
    );
  }

  return t('{{summary}} ({{total}} operators for this feature).', {
    summary: parts.join(', '),
    total: overview.totalCount,
  });
};

const getOverviewStatusLabel = (overview: CapabilityOperatorOverview, t: TFunction): string => {
  if (overview.failedCount > 0) {
    return t('Failed');
  }
  if (overview.installingCount > 0) {
    return t('Installing');
  }
  if (overview.installedCount === overview.totalCount) {
    return t('Installed');
  }
  if (overview.installedCount === 0) {
    return t('Not installed');
  }
  return t('Installed');
};

/** Compact row label, e.g. "(3/5) Installed". */
export const getCapabilityOperatorOverviewCompactLabel = (
  overview: CapabilityOperatorOverview,
  t: TFunction,
): string =>
  t('({{installed}}/{{total}}) {{status}}', {
    installed: overview.installedCount,
    status: getOverviewStatusLabel(overview, t),
    total: overview.totalCount,
  });

export const getMissingOperatorsForCapability = (
  capability: CapabilityInventoryItem,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
): VirtualizationFeatureOperators[] => {
  const operators = filterBundleOperatorNames(capability.operators);

  if (!isLiveScenario || !operatorDetailsMap) {
    return capability.installStatus === 'missing' ? operators : [];
  }

  return operators.filter(
    (operatorName) => getOperatorInstallStatus(operatorName, operatorDetailsMap) === 'missing',
  );
};

export type CapabilityOperatorRow = {
  label: string;
  operatorName: VirtualizationFeatureOperators;
  status: CapabilityInstallStatus;
};

export const getCapabilityOperatorRows = (
  capability: CapabilityInventoryItem,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
  t: TFunction,
): CapabilityOperatorRow[] =>
  filterBundleOperatorNames(capability.operators).map((operatorName) => ({
    label: getOperatorCatalogLabel(operatorName, t),
    operatorName,
    status: isLiveScenario
      ? getOperatorInstallStatus(operatorName, operatorDetailsMap)
      : capability.installStatus,
  }));
