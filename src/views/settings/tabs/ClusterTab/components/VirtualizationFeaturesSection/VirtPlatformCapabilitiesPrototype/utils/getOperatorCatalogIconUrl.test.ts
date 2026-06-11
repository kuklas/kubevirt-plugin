import { PackageManifestKind } from '@overview/utils/types';
import { VirtFeatureOperatorItemsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import {
  getOperatorCatalogIconUrl,
  getPackageManifestIconSubresourceUrl,
} from './getOperatorCatalogIconUrl';

const buildPackageManifest = (base64data?: string): PackageManifestKind =>
  ({
    metadata: {
      name: 'cluster-kube-descheduler-operator',
    },
    status: {
      catalogSource: 'redhat-operators',
      catalogSourceNamespace: 'openshift-marketplace',
      channels: [
        {
          currentCSV: 'cluster-kube-descheduler-operator.v1.0.0',
          currentCSVDesc: {
            displayName: 'Descheduler Operator',
            icon: base64data ? [{ base64data, mediatype: 'image/png' }] : [],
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

describe('getPackageManifestIconSubresourceUrl', () => {
  it('returns the OLM icon subresource URL used by the Ecosystem', () => {
    expect(getPackageManifestIconSubresourceUrl(buildPackageManifest())).toBe(
      '/api/kubernetes/apis/packages.operators.coreos.com/v1/namespaces/openshift-marketplace/packagemanifests/cluster-kube-descheduler-operator/icon?resourceVersion=cluster-kube-descheduler-operator.v1.0.0',
    );
  });
});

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
        packageManifests: [],
        subscriptions: [],
      },
    );

    expect(iconUrl).toBe('data:image/png;base64,abc123');
  });

  it('falls back to the icon subresource when inline icon data is unavailable', () => {
    const packageManifest = buildPackageManifest();

    expect(
      getOperatorCatalogIconUrl('cluster-kube-descheduler-operator', undefined, {
        clusterServiceVersions: [],
        operatorGroups: [],
        packageManifests: [packageManifest],
        subscriptions: [],
      }),
    ).toBe(getPackageManifestIconSubresourceUrl(packageManifest));
  });

  it('returns undefined when no package metadata or installed CSV icon is available', () => {
    expect(
      getOperatorCatalogIconUrl('metallb-operator', undefined, {
        clusterServiceVersions: [],
        operatorGroups: [],
        packageManifests: [],
        subscriptions: [],
      }),
    ).toBeUndefined();
  });
});
