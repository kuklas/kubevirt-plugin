import { TFunction } from 'i18next';

import {
  getCapabilityInstallSummaryHint,
  getCapabilitySummaryText,
} from './getCapabilitySummaryText';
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
  id: 'virtualization-dashboards',
  installStatus: 'missing',
  operators: ['cluster-observability-operator'],
  title: 'Virtualization dashboards',
  ...overrides,
});

describe('getCapabilityInstallSummaryHint', () => {
  it('returns partial installed count for the install toolbar', () => {
    const items = [
      createItem({ installStatus: 'healthy' }),
      createItem({ id: 'host-network', installStatus: 'missing' }),
    ];

    expect(getCapabilityInstallSummaryHint(items, t)).toBe('1 of 2 installed');
  });

  it('returns null when all features are active', () => {
    const items = [
      createItem({ installStatus: 'healthy' }),
      createItem({ id: 'host-network', installStatus: 'healthy' }),
    ];

    expect(getCapabilityInstallSummaryHint(items, t)).toBeNull();
  });

  it('shows zero installed count when no features are active yet', () => {
    const items = [
      createItem({ installStatus: 'missing' }),
      createItem({ installStatus: 'missing' }),
    ];

    expect(getCapabilityInstallSummaryHint(items, t)).toBe('0 of 2 installed');
  });
});

describe('getCapabilitySummaryText', () => {
  it('reports all active when every capability is healthy', () => {
    const items = Array.from({ length: 11 }, (_, index) =>
      createItem({
        id: `cap-${index}` as CapabilityInventoryItem['id'],
        installStatus: 'healthy',
      }),
    );

    expect(getCapabilitySummaryText(items, t)).toBe('All 11 capabilities are active');
  });

  it('reports partial active when some capabilities are healthy', () => {
    const items = [
      createItem({ installStatus: 'healthy' }),
      createItem({ id: 'vm-migration', installStatus: 'healthy' }),
      createItem({ id: 'host-network', installStatus: 'missing' }),
    ];

    expect(getCapabilitySummaryText(items, t)).toBe('2 of 3 capabilities are active');
  });

  it('uses managed-by-autopilot wording when nothing is installed yet', () => {
    const items = Array.from({ length: 11 }, (_, index) =>
      createItem({ id: `cap-${index}` as CapabilityInventoryItem['id'], installStatus: 'missing' }),
    );

    expect(getCapabilitySummaryText(items, t)).toBe('All 11 capabilities are managed by autopilot');
  });

  it('reports opted-out capabilities when all are healthy', () => {
    const items = [
      createItem({ autopilotEnabled: true, installStatus: 'healthy' }),
      createItem({ autopilotEnabled: true, id: 'host-network', installStatus: 'healthy' }),
      createItem({ autopilotEnabled: false, id: 'load-balancing', installStatus: 'healthy' }),
    ];

    expect(getCapabilitySummaryText(items, t)).toBe(
      '3 of 3 capabilities are active; 1 opted out of autopilot',
    );
  });

  it('reports opted out when nothing is installed', () => {
    const items = [
      createItem({ autopilotEnabled: false }),
      createItem({ autopilotEnabled: false }),
    ];

    expect(getCapabilitySummaryText(items, t)).toBe(
      '0 of 2 capabilities are managed by autopilot; 2 opted out',
    );
  });
});
