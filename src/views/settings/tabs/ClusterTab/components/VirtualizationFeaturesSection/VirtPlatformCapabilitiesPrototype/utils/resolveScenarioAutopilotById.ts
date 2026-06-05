import { CapabilityId, PLATFORM_CAPABILITY_IDS } from './capabilityIds';
import { DemoScenario } from './demoScenarios';

export const resolveScenarioAutopilotById = (
  scenario: Pick<DemoScenario, 'autopilotById' | 'savedAutopilotById'>,
): Record<CapabilityId, boolean> =>
  PLATFORM_CAPABILITY_IDS.reduce(
    (acc, id) => ({
      ...acc,
      [id]: scenario.savedAutopilotById?.[id] ?? scenario.autopilotById?.[id] ?? false,
    }),
    {} as Record<CapabilityId, boolean>,
  );
