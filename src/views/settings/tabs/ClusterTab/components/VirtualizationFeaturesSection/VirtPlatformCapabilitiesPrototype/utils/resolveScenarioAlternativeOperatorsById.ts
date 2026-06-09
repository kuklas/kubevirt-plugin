import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityId } from './capabilityIds';
import { DemoScenario } from './demoScenarios';

export const resolveScenarioAlternativeOperatorsById = (
  scenario: Pick<DemoScenario, 'alternativeOperatorsById'>,
): Partial<Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>> =>
  scenario.alternativeOperatorsById ?? {};
