import { TFunction } from 'i18next';

import { getCapabilitySummaryText } from './getCapabilitySummaryText';
import { CapabilityInventoryItem } from './types';

const t = ((key: string, options?: Record<string, number>) => {
  if (options) {
    return Object.entries(options).reduce(
      (result, [name, value]) => result.replace(`{{${name}}}`, String(value)),
      key,
    );
  }
  return key;
}) as TFunction;

const createItem = (overrides: Partial<CapabilityInventoryItem> = {}): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: 'description',
  helpBody: 'help',
  id: 'observability',
  installStatus: 'missing',
  operators: ['cluster-observability-operator'],
  title: 'Platform observability',
  ...overrides,
});

describe('getCapabilitySummaryText', () => {
  it('reports all active when every capability is healthy', () => {
    const items = Array.from({ length: 5 }, (_, index) =>
      createItem({ id: `cap-${index}` as CapabilityInventoryItem['id'], installStatus: 'healthy' }),
    );

    expect(getCapabilitySummaryText(items, false, t)).toBe('All 5 capabilities are active');
  });

  it('reports partial active when some capabilities are healthy', () => {
    const items = [
      createItem({ installStatus: 'healthy' }),
      createItem({ id: 'network-observability', installStatus: 'healthy' }),
      createItem({ id: 'host-network', installStatus: 'missing' }),
    ];

    expect(getCapabilitySummaryText(items, false, t)).toBe('2 of 3 capabilities are active');
  });

  it('uses manual wording when global autopilot is off', () => {
    const items = [
      createItem({ autopilotEnabled: true }),
      createItem({ autopilotEnabled: true }),
      createItem({ autopilotEnabled: false }),
    ];

    expect(getCapabilitySummaryText(items, false, t)).toBe(
      '2 of 3 capabilities are enabled manually',
    );
  });

  it('uses managed-by-autopilot wording when global autopilot is on', () => {
    const items = Array.from({ length: 5 }, (_, index) =>
      createItem({ id: `cap-${index}` as CapabilityInventoryItem['id'], installStatus: 'missing' }),
    );

    expect(getCapabilitySummaryText(items, true, t)).toBe(
      'All 5 capabilities are managed by autopilot',
    );
    expect(getCapabilitySummaryText(items, true, t)).not.toContain('enabled for autopilot');
  });

  it('says none active when nothing is installed or configured', () => {
    const items = [
      createItem({ autopilotEnabled: false }),
      createItem({ autopilotEnabled: false }),
    ];

    expect(getCapabilitySummaryText(items, false, t)).toBe('No capabilities are active yet');
  });
});
