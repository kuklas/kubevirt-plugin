import {
  getCapabilityOperatorOverview,
  getCapabilityOperatorOverviewCompactLabel,
  getCapabilityOperatorOverviewSummary,
} from './getCapabilityOperatorOverview';
import { CapabilityInventoryItem } from './types';

const t = ((key: string, options?: Record<string, number | string>) => {
  if (!options) {
    return key;
  }
  return Object.entries(options).reduce(
    (result, [name, value]) => result.replace(`{{${name}}}`, String(value)),
    key,
  );
}) as never;

const baseCapability = (overrides: Partial<CapabilityInventoryItem>): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id: 'virtualization-dashboards',
  installStatus: 'healthy',
  operators: ['cluster-observability-operator', 'loki-operator', 'netobserv-operator'],
  title: 'Virtualization dashboards',
  ...overrides,
});

describe('getCapabilityOperatorOverview', () => {
  it('uses capability install status in demo mode', () => {
    const overview = getCapabilityOperatorOverview(
      baseCapability({ installStatus: 'missing' }),
      undefined,
      false,
    );

    expect(overview.status).toBe('missing');
    expect(overview.missingCount).toBe(3);
    expect(overview.totalCount).toBe(3);
  });

  it('treats alternative solution operators as satisfied', () => {
    const capability = baseCapability({
      id: 'high-availability',
      operators: ['node-healthcheck-operator', 'fence-agents-remediation'],
    });
    const overview = getCapabilityOperatorOverview(
      capability,
      {
        'fence-agents-remediation': { installState: 'notInstalled' },
        'node-healthcheck-operator': { installState: 'notInstalled' },
      } as never,
      true,
      {
        'high-availability': {
          'fence-agents-remediation': true,
        },
      },
    );

    expect(overview.status).toBe('missing');
    expect(overview.alternativeCount).toBe(1);
    expect(overview.missingCount).toBe(1);
    expect(getCapabilityOperatorOverviewCompactLabel(overview, t)).toBe('(1/2) Not installed');
  });

  it('aggregates live operator states', () => {
    const overview = getCapabilityOperatorOverview(
      baseCapability({}),
      {
        'cluster-observability-operator': { installState: 'installed' },
        'loki-operator': { installState: 'installed' },
        'netobserv-operator': { installState: 'notInstalled' },
      } as never,
      true,
    );

    expect(overview.status).toBe('missing');
    expect(overview.installedCount).toBe(2);
    expect(overview.missingCount).toBe(1);
  });
});

describe('getCapabilityOperatorOverviewCompactLabel', () => {
  it('formats installed count label', () => {
    const overview = getCapabilityOperatorOverview(
      baseCapability({ installStatus: 'healthy' }),
      undefined,
      false,
    );

    expect(getCapabilityOperatorOverviewCompactLabel(overview, t)).toBe('(3/3) Installed');
  });
});

describe('getCapabilityOperatorOverviewSummary', () => {
  it('summarizes partial install for multi-operator features', () => {
    const capability = baseCapability({});
    const overview = getCapabilityOperatorOverview(capability, {} as never, true);

    overview.installedCount = 2;
    overview.missingCount = 1;
    overview.status = 'missing';

    expect(getCapabilityOperatorOverviewSummary(capability, overview, t)).toContain('2 installed');
  });
});
