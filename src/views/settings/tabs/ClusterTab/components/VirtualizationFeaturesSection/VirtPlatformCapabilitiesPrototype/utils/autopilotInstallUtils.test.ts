import { areMissingCapabilitiesAutopilotEnabled } from './autopilotInstallUtils';
import { CapabilityInventoryItem } from './types';

const item = (
  id: CapabilityInventoryItem['id'],
  installStatus: CapabilityInventoryItem['installStatus'],
): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id,
  installStatus,
  operators: [],
  title: id,
});

describe('areMissingCapabilitiesAutopilotEnabled', () => {
  it('returns false when no missing capabilities', () => {
    expect(
      areMissingCapabilitiesAutopilotEnabled([item('virtualization-dashboards', 'healthy')], {
        'virtualization-dashboards': true,
      } as never),
    ).toBe(false);
  });

  it('returns false when a missing capability has autopilot off', () => {
    expect(
      areMissingCapabilitiesAutopilotEnabled(
        [item('virtualization-dashboards', 'missing'), item('host-network', 'healthy')],
        { 'host-network': true, 'virtualization-dashboards': false } as never,
      ),
    ).toBe(false);
  });

  it('returns true when every missing capability has autopilot on', () => {
    expect(
      areMissingCapabilitiesAutopilotEnabled(
        [item('virtualization-dashboards', 'missing'), item('host-network', 'healthy')],
        { 'host-network': false, 'virtualization-dashboards': true } as never,
      ),
    ).toBe(true);
  });
});
