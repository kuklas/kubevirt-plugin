import { DESCHEDULER_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

const OPERATORS_WITH_SETTINGS = new Set<VirtualizationFeatureOperators>([
  DESCHEDULER_OPERATOR_NAME,
]);

export const hasOperatorSettings = (operatorName: VirtualizationFeatureOperators): boolean =>
  OPERATORS_WITH_SETTINGS.has(operatorName);
