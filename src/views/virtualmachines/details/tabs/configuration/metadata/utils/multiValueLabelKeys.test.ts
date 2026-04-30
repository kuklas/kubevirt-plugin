import {
  allocatePhysicalLabelKey,
  getDisplayKeyInLabelGroup,
  rfc1123DnsSubdomainPrefixForMultiValueLabels,
  slugFromLabelValue,
} from './multiValueLabelKeys';

describe('slugFromLabelValue', () => {
  it('slugifies simple values', () => {
    expect(slugFromLabelValue('Yifat', 1)).toBe('yifat');
  });
});

describe('rfc1123DnsSubdomainPrefixForMultiValueLabels', () => {
  it('lowercases a simple logical key for use as a Kubernetes label prefix', () => {
    expect(rfc1123DnsSubdomainPrefixForMultiValueLabels('Owner')).toBe('owner');
    expect(rfc1123DnsSubdomainPrefixForMultiValueLabels('app.kubernetes.io/name')).toBe(
      'app.kubernetes.io',
    );
  });
});

describe('allocatePhysicalLabelKey', () => {
  it('uses bare logical key for the first of several same-logical rows', () => {
    const next: Record<string, string> = {};
    expect(allocatePhysicalLabelKey(next, 'Owner', 'Stefan', 0, 2)).toBe('Owner');
    next.Owner = 'Stefan';
    expect(allocatePhysicalLabelKey(next, 'Owner', 'Yifat', 1, 2)).toBe('owner/yifat');
  });
});

describe('getDisplayKeyInLabelGroup', () => {
  it('shows logical key for suffixed rows when a bare key exists in the group', () => {
    const entries: [string, string][] = [
      ['Owner', 'Stefan'],
      ['owner/yifat', 'Yifat'],
    ];
    expect(getDisplayKeyInLabelGroup('owner', 'Owner', entries)).toBe('Owner');
    expect(getDisplayKeyInLabelGroup('owner', 'owner/yifat', entries)).toBe('Owner');
  });

  it('shows full key when there is no bare key in the group', () => {
    const entries: [string, string][] = [
      ['application/part-of', 'store'],
      ['application/component', 'ui'],
    ];
    expect(getDisplayKeyInLabelGroup('application', 'application/part-of', entries)).toBe(
      'application/part-of',
    );
  });
});
