import {
  DESCHEDULER_OPERATOR_NAME,
  FENCE_AGENTS_OPERATOR_NAME,
  NODE_HEALTH_OPERATOR_NAME,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

/** Operators that support an alternative-solution opt-out in platform capabilities (HA + load balance). */
export const ALTERNATIVE_SOLUTION_OPERATORS = new Set<VirtualizationFeatureOperators>([
  NODE_HEALTH_OPERATOR_NAME,
  FENCE_AGENTS_OPERATOR_NAME,
  DESCHEDULER_OPERATOR_NAME,
]);

export const supportsOperatorAlternativeSolution = (
  operatorName: VirtualizationFeatureOperators,
): boolean => ALTERNATIVE_SOLUTION_OPERATORS.has(operatorName);
