import { DemoScenario } from './demoScenarios';
import { CapabilityId } from './types';

const CAPABILITY_IDS: CapabilityId[] = [
  'observability',
  'network-observability',
  'host-network',
  'high-availability',
  'load-balancing',
];

export const resolveScenarioAutopilotById = (
  scenario: Pick<DemoScenario, 'autopilotById' | 'savedAutopilotById'>,
): Record<CapabilityId, boolean> =>
  CAPABILITY_IDS.reduce(
    (acc, id) => ({
      ...acc,
      [id]: scenario.savedAutopilotById?.[id] ?? scenario.autopilotById?.[id] ?? false,
    }),
    {} as Record<CapabilityId, boolean>,
  );
