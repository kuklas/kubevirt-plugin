import {
  VM_LABEL_SEARCH_SYSTEM_TOKEN,
  vmLabelSearchAllTokensMatch,
  vmLabelSearchGroupToken,
  vmLabelSearchTokenMatches,
} from './vmLabelFilterTokens';

describe('vmLabelSearchTokenMatches', () => {
  it('matches exact key=value', () => {
    expect(vmLabelSearchTokenMatches({ app: 'web' }, 'app=web')).toBe(true);
    expect(vmLabelSearchTokenMatches({ app: 'web' }, 'app=other')).toBe(false);
  });

  it('matches system token when any system label exists', () => {
    expect(
      vmLabelSearchTokenMatches({ 'vm.kubevirt.io/name': 'x' }, VM_LABEL_SEARCH_SYSTEM_TOKEN),
    ).toBe(true);
    expect(vmLabelSearchTokenMatches({ app: 'web' }, VM_LABEL_SEARCH_SYSTEM_TOKEN)).toBe(false);
  });

  it('matches group token by key prefix segment', () => {
    const token = vmLabelSearchGroupToken('application');
    expect(
      vmLabelSearchTokenMatches(
        { 'application/component': 'ui', 'application/part-of': 'store' },
        token,
      ),
    ).toBe(true);
    expect(vmLabelSearchTokenMatches({ app: 'web' }, token)).toBe(false);
  });

  it('matches group token when key equals group id without slash', () => {
    const token = vmLabelSearchGroupToken('Environment');
    expect(vmLabelSearchTokenMatches({ Environment: 'prod' }, token)).toBe(true);
  });

  it('matches group token case-insensitively against prefixed label keys', () => {
    const token = vmLabelSearchGroupToken('Application');
    expect(vmLabelSearchTokenMatches({ 'application/component': 'ui' }, token)).toBe(true);
  });
});

describe('vmLabelSearchAllTokensMatch', () => {
  it('ORs multiple values for the same key', () => {
    const labels = { tier: 'gold' };
    expect(vmLabelSearchAllTokensMatch(labels, ['tier=silver', 'tier=gold'])).toBe(true);
    expect(vmLabelSearchAllTokensMatch(labels, ['tier=silver', 'tier=bronze'])).toBe(false);
  });

  it('ANDs different keys', () => {
    expect(vmLabelSearchAllTokensMatch({ a: '1', b: '2' }, ['a=1', 'b=2'])).toBe(true);
    expect(vmLabelSearchAllTokensMatch({ a: '1', b: '3' }, ['a=1', 'b=2'])).toBe(false);
  });
});
