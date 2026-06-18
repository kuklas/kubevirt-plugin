import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { DemoScenario } from './demoScenarios';
import { getOperatorRecommendationRevision } from './getOperatorRecommendationRevision';
import { CapabilityId } from './types';

export const resolveScenarioIgnoredOperatorRecommendationRevisionById = (
  scenario: DemoScenario,
): Partial<Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, string>>>> => {
  const seed = scenario.seedIgnoredOperatorRecommendations ?? {};

  return Object.entries(seed).reduce<
    Partial<Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, string>>>>
  >((acc, [capabilityId, operatorNames]) => {
    const revisions = operatorNames.reduce<Partial<Record<VirtualizationFeatureOperators, string>>>(
      (operatorAcc, operatorName) => {
        operatorAcc[operatorName] = getOperatorRecommendationRevision(
          capabilityId as CapabilityId,
          operatorName,
        );
        return operatorAcc;
      },
      {},
    );

    acc[capabilityId as CapabilityId] = revisions;
    return acc;
  }, {});
};
