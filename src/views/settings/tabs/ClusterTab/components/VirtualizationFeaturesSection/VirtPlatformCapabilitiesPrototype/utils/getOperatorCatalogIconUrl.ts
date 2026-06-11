import { getName } from '@kubevirt-utils/resources/shared';
import { BASE_K8S_API_PATH } from '@multicluster/constants';
import {
  ClusterServiceVersionIcon,
  ClusterServiceVersionKind,
  PackageManifestKind,
} from '@overview/utils/types';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import {
  OperatorResources,
  VirtFeatureOperatorItemsMap,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';
import { clusterServiceVersionFor } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/utils';
// Same Red Hat fallback icon used by the Software Catalog tile set.
import redhatImg from '@topology/utils/icon-image-utils/imgs/logos/redhat.svg';

const getIconDataUrl = (icon?: ClusterServiceVersionIcon): string | undefined => {
  if (!icon?.base64data || !icon?.mediatype) {
    return undefined;
  }

  return `data:${icon.mediatype};base64,${icon.base64data}`;
};

const getDefaultChannel = (packageManifest?: PackageManifestKind) => {
  const { channels, defaultChannel } = packageManifest?.status ?? {};

  return channels?.find(({ name }) => name === defaultChannel) ?? channels?.[0];
};

const getPackageManifestIconUrl = (packageManifest?: PackageManifestKind): string | undefined =>
  getIconDataUrl(getDefaultChannel(packageManifest)?.currentCSVDesc?.icon?.[0]);

/** Same icon subresource URL the OpenShift Ecosystem uses when CSV icons are not inlined. */
export const getPackageManifestIconSubresourceUrl = (
  packageManifest?: PackageManifestKind,
): string | undefined => {
  const packageName = packageManifest?.metadata?.name;
  const catalogSourceNamespace = packageManifest?.status?.catalogSourceNamespace;
  const resourceVersion = getDefaultChannel(packageManifest)?.currentCSV;

  if (!packageName || !catalogSourceNamespace || !resourceVersion) {
    return undefined;
  }

  const query = new URLSearchParams({ resourceVersion }).toString();

  return `${BASE_K8S_API_PATH}/apis/packages.operators.coreos.com/v1/namespaces/${catalogSourceNamespace}/packagemanifests/${packageName}/icon?${query}`;
};

const getInstalledCsvIconUrl = (
  installedCsvName: string | undefined,
  clusterServiceVersions: ClusterServiceVersionKind[] | undefined,
): string | undefined => {
  if (!installedCsvName || !clusterServiceVersions?.length) {
    return undefined;
  }

  const csv = clusterServiceVersionFor(clusterServiceVersions, installedCsvName);

  return getIconDataUrl(csv?.spec?.icon?.[0]);
};

const getOperatorCatalogIconFallback = (): string | undefined =>
  typeof redhatImg === 'string' && redhatImg.length > 0 ? redhatImg : undefined;

const findPackageManifestForOperator = (
  operatorName: VirtualizationFeatureOperators,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  packageManifests: PackageManifestKind[] | undefined,
): PackageManifestKind | undefined => {
  const operatorItem = operatorItemsMap?.[operatorName]?.[0];

  if (operatorItem?.obj) {
    return operatorItem.obj;
  }

  return packageManifests?.find((packageManifest) => getName(packageManifest) === operatorName);
};

/** Resolves the Ecosystem operator icon from OLM package metadata, icon subresource, or installed CSV. */
export const getOperatorCatalogIconUrl = (
  operatorName: VirtualizationFeatureOperators,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  operatorResources: OperatorResources | undefined,
): string | undefined => {
  const packageManifest = findPackageManifestForOperator(
    operatorName,
    operatorItemsMap,
    operatorResources?.packageManifests,
  );

  const packageIconUrl = getPackageManifestIconUrl(packageManifest);
  if (packageIconUrl) {
    return packageIconUrl;
  }

  const packageIconSubresourceUrl = getPackageManifestIconSubresourceUrl(packageManifest);
  if (packageIconSubresourceUrl) {
    return packageIconSubresourceUrl;
  }

  const operatorItem = operatorItemsMap?.[operatorName]?.[0];
  const installedCsvIconUrl = getInstalledCsvIconUrl(
    operatorItem?.subscription?.status?.installedCSV,
    operatorResources?.clusterServiceVersions,
  );
  if (installedCsvIconUrl) {
    return installedCsvIconUrl;
  }

  return getOperatorCatalogIconFallback();
};
