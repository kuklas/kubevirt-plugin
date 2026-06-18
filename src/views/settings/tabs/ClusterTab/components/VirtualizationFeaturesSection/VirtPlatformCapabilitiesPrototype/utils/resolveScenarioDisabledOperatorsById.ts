import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { DemoScenario } from './demoScenarios';
import { CapabilityId } from './types';

export const resolveScenarioDisabledOperatorsById = (
  scenario: DemoScenario,
): Partial<Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>> =>
  scenario.seedDisabledOperatorsById ?? {};
