import { resolveOperatorAutopilotEnabled } from './resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from './types';

const baseCapability = (
  overrides: Partial<CapabilityInventoryItem> = {},
): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id: 'load-balancing',
  installStatus: 'healthy',
  operators: ['metallb-operator'],
  title: 'Load balancing',
  ...overrides,
});

describe('resolveOperatorAutopilotEnabled', () => {
  it('returns false when feature autopilot is off', () => {
    expect(
      resolveOperatorAutopilotEnabled(
        baseCapability({ autopilotEnabled: false }),
        'metallb-operator',
      ),
    ).toBe(false);
  });

  it('returns false when operator is opted out', () => {
    expect(
      resolveOperatorAutopilotEnabled(baseCapability(), 'metallb-operator', {
        'metallb-operator': true,
      }),
    ).toBe(false);
  });

  it('returns true when feature and operator autopilot are on', () => {
    expect(resolveOperatorAutopilotEnabled(baseCapability(), 'metallb-operator')).toBe(true);
  });
});
