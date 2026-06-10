import { PackageManifestKind } from '@overview/utils/types';
import { VirtFeatureOperatorItemsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { getOperatorCatalogIconUrl } from './getOperatorCatalogIconUrl';

const buildPackageManifest = (base64data: string): PackageManifestKind =>
  ({
    status: {
      catalogSource: 'redhat-operators',
      catalogSourceNamespace: 'openshift-marketplace',
      channels: [
        {
          currentCSVDesc: {
            displayName: 'Descheduler Operator',
            icon: [{ base64data, mediatype: 'image/png' }],
            provider: { name: 'Red Hat, Inc.' },
            version: '1.0.0',
          },
          name: 'stable',
        },
      ],
      defaultChannel: 'stable',
      packageName: 'cluster-kube-descheduler-operator',
    },
  } as PackageManifestKind);

describe('getOperatorCatalogIconUrl', () => {
  it('returns a data URL from the operator package manifest icon', () => {
    const operatorItemsMap = {
      'cluster-kube-descheduler-operator': [
        {
          name: 'Descheduler Operator',
          obj: buildPackageManifest('abc123'),
          uid: 'cluster-kube-descheduler-operator-redhat-operators-openshift-marketplace',
        },
      ],
    } as VirtFeatureOperatorItemsMap;

    const iconUrl = getOperatorCatalogIconUrl(
      'cluster-kube-descheduler-operator',
      operatorItemsMap,
      {
        clusterServiceVersions: [],
        operatorGroups: [],
        subscriptions: [],
      },
    );

    expect(iconUrl).toBe('data:image/png;base64,abc123');
  });

  it('returns undefined when no package metadata or installed CSV icon is available', () => {
    expect(
      getOperatorCatalogIconUrl('metallb-operator', undefined, {
        clusterServiceVersions: [],
        operatorGroups: [],
        subscriptions: [],
      }),
    ).toBeUndefined();
  });
});
