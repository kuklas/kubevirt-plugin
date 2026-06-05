import { TFunction } from 'i18next';

import {
  ClusterServiceVersionModel,
  SubscriptionModel,
} from '@kubevirt-ui-ext/kubevirt-api/console';
import { getResourceUrl } from '@kubevirt-utils/resources/shared';
import {
  InstallState,
  VirtualizationFeatureOperators,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import {
  OperatorDetailsMap,
  OperatorResources,
  VirtFeatureOperatorItemsMap,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';
import { clusterServiceVersionFor } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/utils';

import { getOperatorCatalogLabel } from './getOperatorCatalogLabel';
import { getOperatorCatalogUrl } from './getOperatorCatalogUrl';
import { CapabilityInstallStatus } from './types';

export type CapabilityOperatorIssueLink = {
  label: string;
  resourceKind: 'ClusterServiceVersion' | 'Software Catalog' | 'Subscription';
  url: string;
};

const ISSUE_INSTALL_STATES: InstallState[] = [InstallState.FAILED, InstallState.INSTALLING];

const capabilityStatusToInstallState = (
  status: CapabilityInstallStatus,
): InstallState | undefined => {
  switch (status) {
    case 'degraded':
      return InstallState.FAILED;
    case 'installing':
      return InstallState.INSTALLING;
    default:
      return undefined;
  }
};

export const getCapabilityOperatorIssueLinks = (
  operators: VirtualizationFeatureOperators[],
  capabilityStatus: CapabilityInstallStatus,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
  operatorResources: OperatorResources | undefined,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  namespace: string,
  t: TFunction,
): CapabilityOperatorIssueLink[] => {
  const fallbackInstallState = capabilityStatusToInstallState(capabilityStatus);
  const hasCapabilityIssue = capabilityStatus === 'degraded' || capabilityStatus === 'installing';

  const links: CapabilityOperatorIssueLink[] = [];

  operators.forEach((operatorName) => {
    const operatorItems = operatorItemsMap?.[operatorName] ?? [];
    const operatorItem = operatorItems[0];
    const detailsInstallState = operatorDetailsMap?.[operatorName]?.installState;

    const installState =
      operatorItem?.installState && operatorItem.installState !== InstallState.UNKNOWN
        ? operatorItem.installState
        : detailsInstallState ?? fallbackInstallState;

    if (!hasCapabilityIssue && (!installState || !ISSUE_INSTALL_STATES.includes(installState))) {
      return;
    }

    const subscription = operatorItem?.subscription;
    const csvName = subscription?.status?.installedCSV;
    const clusterServiceVersion =
      csvName &&
      operatorResources?.clusterServiceVersions &&
      clusterServiceVersionFor(operatorResources.clusterServiceVersions, csvName);

    if (
      clusterServiceVersion &&
      (hasCapabilityIssue || (installState && ISSUE_INSTALL_STATES.includes(installState)))
    ) {
      const csvUrl = getResourceUrl({
        model: ClusterServiceVersionModel,
        resource: clusterServiceVersion,
      });

      if (csvUrl) {
        links.push({
          label: clusterServiceVersion.metadata.name,
          resourceKind: 'ClusterServiceVersion',
          url: csvUrl,
        });
        return;
      }
    }

    if (subscription) {
      const subscriptionUrl = getResourceUrl({ model: SubscriptionModel, resource: subscription });

      if (subscriptionUrl) {
        links.push({
          label: subscription.metadata.name,
          resourceKind: 'Subscription',
          url: subscriptionUrl,
        });
        return;
      }
    }

    const catalogLabel = getOperatorCatalogLabel(operatorName, t);
    const catalogUrl =
      operatorDetailsMap?.[operatorName]?.operatorHubURL ??
      getOperatorCatalogUrl(operatorName, operatorDetailsMap, operatorItemsMap, namespace);

    links.push({
      label: catalogLabel,
      resourceKind: 'Software Catalog',
      url: catalogUrl,
    });
  });

  return links;
};

export const getIssueLinkActionLabel = (
  link: CapabilityOperatorIssueLink,
  installState: CapabilityInstallStatus,
  t: TFunction,
): string => {
  if (link.resourceKind === 'ClusterServiceVersion') {
    return installState === 'installing'
      ? t('View installing ClusterServiceVersion {{name}}', { name: link.label })
      : t('View failed ClusterServiceVersion {{name}}', { name: link.label });
  }

  if (link.resourceKind === 'Subscription') {
    return t('View Subscription {{name}}', { name: link.label });
  }

  return t('Open {{name}} in Software Catalog', { name: link.label });
};
