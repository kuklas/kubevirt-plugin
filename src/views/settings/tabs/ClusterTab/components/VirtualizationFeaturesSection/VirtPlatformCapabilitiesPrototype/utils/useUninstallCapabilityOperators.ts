import { useCallback } from 'react';

import { SubscriptionModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { kubevirtConsole } from '@kubevirt-utils/utils/utils';
import { kubevirtK8sDelete } from '@multicluster/k8sRequests';
import { useAccessReview } from '@openshift-console/dynamic-plugin-sdk';
import { SubscriptionKind } from '@overview/utils/types';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';

import {
  getCapabilityOperatorSubscriptions,
  getOperatorSubscription,
} from './getCapabilityOperatorSubscriptions';
import { CapabilityInventoryItem } from './types';

export const useUninstallCapabilityOperators = () => {
  const cluster = useSettingsCluster();
  const { activeScenario, scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorItemsMap } = useVirtualizationFeaturesContext();

  const [canDeleteSubscription, canDeleteSubscriptionLoaded] = useAccessReview({
    group: SubscriptionModel.apiGroup,
    resource: SubscriptionModel.plural,
    verb: 'delete',
  });

  const demoUninstallPermissionOverride = activeScenario.canManageAutopilot;

  const canUninstallOperators = !isLiveScenario
    ? demoUninstallPermissionOverride ?? true
    : canDeleteSubscriptionLoaded && canDeleteSubscription;

  const canUninstallOperatorsLoaded = !isLiveScenario ? true : canDeleteSubscriptionLoaded;

  const uninstallCapabilityOperators = useCallback(
    async (capability: CapabilityInventoryItem, operatorName?: VirtualizationFeatureOperators) => {
      const subscriptions: SubscriptionKind[] = operatorName
        ? [getOperatorSubscription(operatorName, operatorItemsMap)].filter(
            (subscription): subscription is SubscriptionKind => subscription !== undefined,
          )
        : getCapabilityOperatorSubscriptions(capability, operatorItemsMap);

      if (!isLiveScenario) {
        kubevirtConsole.log(
          'Demo: uninstall operators for capability',
          capability.id,
          subscriptions,
        );
        return;
      }

      await Promise.all(
        subscriptions.map((subscription) =>
          kubevirtK8sDelete({ cluster, model: SubscriptionModel, resource: subscription }).catch(
            (err) => {
              kubevirtConsole.error(err);
              throw err;
            },
          ),
        ),
      );
    },
    [cluster, isLiveScenario, operatorItemsMap],
  );

  return {
    canUninstallOperators,
    canUninstallOperatorsLoaded,
    uninstallCapabilityOperators,
  };
};
