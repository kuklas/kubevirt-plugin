import { SubscriptionKind } from '@overview/utils/types';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { VirtFeatureOperatorItemsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { CapabilityInventoryItem } from './types';

export const getOperatorSubscription = (
  operatorName: VirtualizationFeatureOperators,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
): SubscriptionKind | undefined => operatorItemsMap?.[operatorName]?.[0]?.subscription;

export const getCapabilityOperatorSubscriptions = (
  capability: CapabilityInventoryItem,
  operatorItemsMap: undefined | VirtFeatureOperatorItemsMap,
): SubscriptionKind[] =>
  capability.operators.reduce<SubscriptionKind[]>((acc, operatorName) => {
    const subscription = operatorItemsMap?.[operatorName]?.[0]?.subscription;
    if (subscription) {
      acc.push(subscription);
    }
    return acc;
  }, []);

export const capabilityHasInstalledOperators = (
  installStatus: CapabilityInventoryItem['installStatus'],
) => installStatus === 'healthy' || installStatus === 'degraded';
