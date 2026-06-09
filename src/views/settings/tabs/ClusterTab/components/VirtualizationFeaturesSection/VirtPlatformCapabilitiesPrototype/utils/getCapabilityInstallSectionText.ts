import { TFunction } from 'i18next';

import { CapabilityInstallStatus } from './types';

export const getCapabilityInstallSectionText = (
  status: CapabilityInstallStatus,
  t: TFunction,
): string => {
  switch (status) {
    case 'degraded':
      return t(
        'An operator for this capability failed to install or is not healthy. Inspect the ClusterServiceVersion to resolve the issue.',
      );
    case 'healthy':
      return t(
        'Configured objects were applied when the operators for this feature were installed.',
      );
    case 'installing':
      return t(
        'Operators are installing. Recommended configuration will apply when installation completes.',
      );
    case 'missing':
      return t('Install the recommended operators to enable this capability for virtualization.');
    default:
      return '';
  }
};
