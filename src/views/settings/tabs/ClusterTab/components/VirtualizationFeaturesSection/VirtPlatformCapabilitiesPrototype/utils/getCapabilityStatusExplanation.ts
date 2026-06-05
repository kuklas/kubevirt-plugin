import { TFunction } from 'i18next';

import { CapabilityInstallStatus } from './types';

export const getCapabilityStatusExplanation = (
  status: CapabilityInstallStatus,
  t: TFunction,
): string | undefined => {
  switch (status) {
    case 'degraded':
      return t(
        'An operator for this capability failed to install or is not healthy. Open the ClusterServiceVersion link below to inspect the failing resource.',
      );
    case 'installing':
      return t('Operators for this capability are being installed.');
    case 'missing':
      return undefined;
    case 'healthy':
      return undefined;
    default:
      return undefined;
  }
};
