import { MTV_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { InstallState } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { getCapabilityNavigationUrl } from './getCapabilityNavigationUrl';
import { CapabilityInventoryItem } from './types';

const baseCapability = (overrides: Partial<CapabilityInventoryItem>): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id: 'vm-migration',
  installStatus: 'healthy',
  operators: [MTV_OPERATOR_NAME],
  title: 'Migrate VMs',
  ...overrides,
});

describe('getCapabilityNavigationUrl', () => {
  it('links to software catalog when capability is not installed', () => {
    const url = getCapabilityNavigationUrl(
      baseCapability({ installStatus: 'missing' }),
      'missing',
      undefined,
      undefined,
      {
        [MTV_OPERATOR_NAME]: {
          installState: InstallState.NOT_INSTALLED,
          operatorHubURL: '/catalog/ns/openshift-operators?keyword=mtv',
        },
      } as never,
      'openshift-operators',
    );

    expect(url).toContain('/catalog/');
    expect(url).toContain('mtv');
  });

  it('links to ClusterServiceVersion when installed', () => {
    const csvName = 'mtv-operator.v2.8.0';
    const url = getCapabilityNavigationUrl(
      baseCapability({}),
      'healthy',
      {
        [MTV_OPERATOR_NAME]: [
          {
            installState: InstallState.INSTALLED,
            name: 'Migration Toolkit for Virtualization',
            obj: {} as never,
            subscription: {
              metadata: { name: 'mtv-operator', namespace: 'openshift-mtv' },
              status: { installedCSV: csvName },
            } as never,
            uid: 'uid',
          },
        ],
      } as never,
      {
        clusterServiceVersions: [
          { metadata: { name: csvName, namespace: 'openshift-mtv' } } as never,
        ],
        operatorGroups: [],
        packageManifests: [],
        subscriptions: [],
      },
      undefined,
      'openshift-mtv',
    );

    expect(url).toContain(csvName);
  });

  it('falls back to installed operators when no CSV is available', () => {
    const url = getCapabilityNavigationUrl(
      baseCapability({}),
      'healthy',
      undefined,
      undefined,
      undefined,
      'openshift-operators',
    );

    expect(url).toBe('/operatorhub/ns/openshift-operators');
  });
});
