import { getCapabilityAutopilotDisplay } from './getCapabilityAutopilotDisplay';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as never;

const baseCapability = (overrides: Partial<CapabilityInventoryItem>): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id: 'host-network',
  installStatus: 'healthy',
  operators: [],
  title: 'Host network management',
  ...overrides,
});

describe('getCapabilityAutopilotDisplay', () => {
  it('returns off when opted out', () => {
    const display = getCapabilityAutopilotDisplay(
      baseCapability({ autopilotEnabled: false }),
      true,
      t,
    );
    expect(display.label).toBe('Off');
    expect(display.color).toBe('grey');
  });

  it('returns on when install and assets are good', () => {
    const display = getCapabilityAutopilotDisplay(baseCapability({}), true, t);
    expect(display.label).toBe('On');
    expect(display.color).toBe('green');
  });

  it('returns on with red when operators are degraded', () => {
    const display = getCapabilityAutopilotDisplay(
      baseCapability({ installStatus: 'degraded' }),
      true,
      t,
    );
    expect(display.label).toBe('On');
    expect(display.color).toBe('red');
    expect(display.requiresAttentionIcon).toBe(true);
  });

  it('returns on with blue when operators are installing', () => {
    const display = getCapabilityAutopilotDisplay(
      baseCapability({ installStatus: 'installing' }),
      true,
      t,
    );
    expect(display.label).toBe('On');
    expect(display.color).toBe('blue');
    expect(display.requiresAttentionIcon).toBe(true);
  });

  it('does not show attention icon when on and healthy', () => {
    const display = getCapabilityAutopilotDisplay(baseCapability({}), true, t);
    expect(display.requiresAttentionIcon).toBe(false);
  });

  it('explains missing operators in the expanded summary only', () => {
    const display = getCapabilityAutopilotDisplay(
      baseCapability({ installStatus: 'missing' }),
      true,
      t,
    );
    expect(display.label).toBe('On');
    expect(display.expandedSummary).toContain('not installed');
  });
});
