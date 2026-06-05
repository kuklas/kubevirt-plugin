import { getManualAutopilotOperatorCount } from './getManualAutopilotOperatorCount';
import { CapabilityInventoryItem } from './types';

const baseCapability = (
  overrides: Partial<CapabilityInventoryItem> = {},
): CapabilityInventoryItem =>
  ({
    autopilotEnabled: true,
    description: '',
    id: 'load-balancing',
    installStatus: 'healthy',
    operators: ['metallb-operator'],
    title: 'Load balancing',
    ...overrides,
  } as CapabilityInventoryItem);

describe('getManualAutopilotOperatorCount', () => {
  it('returns 0 when cluster autopilot is on', () => {
    expect(getManualAutopilotOperatorCount([baseCapability()], {}, true, undefined, false)).toBe(0);
  });

  it('returns 0 when cluster autopilot is off and no features are managed', () => {
    expect(
      getManualAutopilotOperatorCount(
        [baseCapability({ autopilotEnabled: false })],
        {},
        false,
        undefined,
        false,
      ),
    ).toBe(0);
  });

  it('counts installed operators managed while cluster autopilot is off', () => {
    expect(getManualAutopilotOperatorCount([baseCapability()], {}, false, undefined, false)).toBe(
      1,
    );
  });

  it('does not count operators opted out manually', () => {
    expect(
      getManualAutopilotOperatorCount(
        [baseCapability()],
        { 'load-balancing': { 'metallb-operator': true } },
        false,
        undefined,
        false,
      ),
    ).toBe(0);
  });

  it('does not count missing operators', () => {
    expect(
      getManualAutopilotOperatorCount(
        [baseCapability({ installStatus: 'missing' })],
        {},
        false,
        undefined,
        false,
      ),
    ).toBe(0);
  });
});
