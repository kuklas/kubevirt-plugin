import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityId } from './types';

export const isOperatorUsingAlternativeSolution = (
  capabilityId: CapabilityId,
  operatorName: VirtualizationFeatureOperators,
  alternativeOperatorsById?: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >,
): boolean => Boolean(alternativeOperatorsById?.[capabilityId]?.[operatorName]);
