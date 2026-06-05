import { getCapabilityInstallCounts } from './getCapabilityInstallCounts';
import { CapabilityId, PlatformCapabilityDefinition } from './types';

const definitions: PlatformCapabilityDefinition[] = [
  {
    description: '',
    helpBody: '',
    id: 'host-network' as CapabilityId,
    operators: [],
    title: 'Host network',
  },
  {
    description: '',
    helpBody: '',
    id: 'load-balancing' as CapabilityId,
    operators: [],
    title: 'Load balancing',
  },
];

describe('getCapabilityInstallCounts', () => {
  it('uses live operator map when scenario is live', () => {
    const counts = getCapabilityInstallCounts(definitions, {
      isLiveScenario: true,
      operatorDetailsMap: undefined,
      statusByCapability: {
        'host-network': 'healthy',
        'load-balancing': 'healthy',
      },
    });

    expect(counts.healthy).toBe(0);
    expect(counts.missing).toBe(2);
  });

  it('uses demo scenario statuses when not live', () => {
    const counts = getCapabilityInstallCounts(definitions, {
      isLiveScenario: false,
      statusByCapability: {
        'host-network': 'healthy',
        'load-balancing': 'missing',
      },
    });

    expect(counts.healthy).toBe(1);
    expect(counts.missing).toBe(1);
    expect(counts.total).toBe(2);
  });
});
