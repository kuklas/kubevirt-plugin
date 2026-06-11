import { TFunction } from 'i18next';

import { CLUSTER_OBSERVABILITY_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { InstallState } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { getCapabilityOperatorIssueLinks } from './getCapabilityOperatorIssueLinks';

const t = ((key: string, options?: Record<string, string>) => {
  if (!options) {
    return key;
  }
  return Object.entries(options).reduce(
    (result, [name, value]) => result.replace(`{{${name}}}`, value),
    key,
  );
}) as TFunction;

describe('getCapabilityOperatorIssueLinks', () => {
  it('returns a ClusterServiceVersion link when capability is degraded and CSV exists', () => {
    const csvName = 'cluster-observability-operator.v6.0.0';
    const links = getCapabilityOperatorIssueLinks(
      [CLUSTER_OBSERVABILITY_OPERATOR_NAME],
      'degraded',
      {
        [CLUSTER_OBSERVABILITY_OPERATOR_NAME]: [
          {
            installState: InstallState.FAILED,
            name: 'Cluster Observability Operator',
            obj: {} as never,
            subscription: {
              metadata: { name: 'cluster-observability', namespace: 'openshift-operators' },
              status: { installedCSV: csvName },
            } as never,
            uid: 'uid',
          },
        ],
      } as never,
      {
        clusterServiceVersions: [
          {
            metadata: { name: csvName, namespace: 'openshift-operators' },
          } as never,
        ],
        operatorGroups: [],
        packageManifests: [],
        subscriptions: [],
      },
      undefined,
      'openshift-operators',
      t,
    );

    expect(links).toHaveLength(1);
    expect(links[0].resourceKind).toBe('ClusterServiceVersion');
    expect(links[0].label).toBe(csvName);
    expect(links[0].url).toContain(csvName);
  });
});
