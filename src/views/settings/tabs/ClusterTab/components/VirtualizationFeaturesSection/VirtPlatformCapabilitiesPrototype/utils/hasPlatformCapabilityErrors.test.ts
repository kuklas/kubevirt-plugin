import { hasPlatformCapabilityErrors } from './hasPlatformCapabilityErrors';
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

describe('hasPlatformCapabilityErrors', () => {
  it('returns false when all capabilities are healthy', () => {
    expect(hasPlatformCapabilityErrors([baseCapability({})], t)).toBe(false);
  });

  it('returns true when an operator install failed', () => {
    expect(hasPlatformCapabilityErrors([baseCapability({ installStatus: 'degraded' })], t)).toBe(
      true,
    );
  });

  it('returns false when operators are only missing or installing', () => {
    expect(
      hasPlatformCapabilityErrors(
        [
          baseCapability({ installStatus: 'missing' }),
          baseCapability({ id: 'vm-migration', installStatus: 'installing' }),
        ],
        t,
      ),
    ).toBe(false);
  });
});
