import { CapabilityId } from './types';

const CAPABILITY_IDS: CapabilityId[] = [
  'observability',
  'network-observability',
  'host-network',
  'high-availability',
  'load-balancing',
];

/** Prototype defaults until CNV-85794 reads cluster autopilot state. */
export const DEFAULT_AUTOPILOT_BY_ID: Record<CapabilityId, boolean> = CAPABILITY_IDS.reduce(
  (acc, id) => ({ ...acc, [id]: true }),
  {} as Record<CapabilityId, boolean>,
);

export const getDefaultAutopilotById = (): Record<CapabilityId, boolean> => ({
  ...DEFAULT_AUTOPILOT_BY_ID,
});
