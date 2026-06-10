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

const getPackageManifestIconUrl = (packageManifest?: PackageManifestKind): string | undefined => {
  const { channels, defaultChannel } = packageManifest?.status ?? {};
  const channel = channels?.find(({ name }) => name === defaultChannel) ?? channels?.[0];
  const icon = channel?.currentCSVDesc?.icon?.[0];

  return getIconDataUrl(icon);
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

/** Resolves the Software Catalog operator icon from OLM package metadata or installed CSV. */
export const getOperatorCatalogIconUrl = (
  operatorName: VirtualizationFeatureOperators,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  operatorResources: OperatorResources | undefined,
): string | undefined => {
  const operatorItem = operatorItemsMap?.[operatorName]?.[0];

  const packageIconUrl = getPackageManifestIconUrl(operatorItem?.obj);
  if (packageIconUrl) {
    return packageIconUrl;
  }

  const installedCsvIconUrl = getInstalledCsvIconUrl(
    operatorItem?.subscription?.status?.installedCSV,
    operatorResources?.clusterServiceVersions,
  );
  if (installedCsvIconUrl) {
    return installedCsvIconUrl;
  }

  return getOperatorCatalogIconFallback();
};
