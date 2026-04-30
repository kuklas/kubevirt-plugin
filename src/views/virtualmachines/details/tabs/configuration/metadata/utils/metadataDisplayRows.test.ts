import {
  buildLabelDisplayRows,
  displayGroupIdForMetadataLabel,
  groupIdForLabelKey,
} from './metadataDisplayRows';

describe('groupIdForLabelKey', () => {
  it('uses the full key when there is no slash', () => {
    expect(groupIdForLabelKey('environment')).toBe('environment');
  });

  it('uses the lowercase substring before the first slash (Kubernetes DNS prefix)', () => {
    expect(groupIdForLabelKey('application/component')).toBe('application');
    expect(groupIdForLabelKey('Foo/bar')).toBe('foo');
    expect(groupIdForLabelKey('foo')).toBe('foo');
    expect(groupIdForLabelKey('foo/bar')).toBe('foo');
  });
});

describe('displayGroupIdForMetadataLabel', () => {
  it('merges a bare key with suffixed keys when the prefix matches case-insensitively', () => {
    const keys = ['Owner', 'owner/yifat'];
    expect(displayGroupIdForMetadataLabel('Owner', keys)).toBe('owner');
    expect(displayGroupIdForMetadataLabel('owner/yifat', keys)).toBe('owner');
  });
});

describe('buildLabelDisplayRows', () => {
  it('groups multiple user labels that share the same group id into one expandable label-group row', () => {
    const other: [string, string][] = [
      ['application/part-of', 'store'],
      ['application/component', 'frontend'],
    ];
    const rows = buildLabelDisplayRows([], other, false);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      groupId: 'application',
      type: 'label-group',
    });
    expect((rows[0] as { entries: [string, string][] }).entries).toHaveLength(2);
  });

  it('keeps a single user label as a flat label row', () => {
    const other: [string, string][] = [['team', 'alpha']];
    const rows = buildLabelDisplayRows([], other, false);
    expect(rows).toEqual([{ entry: ['team', 'alpha'], type: 'label' }]);
  });

  it('groups bare key with subkeys under the same prefix (e.g. foo and foo/bar)', () => {
    const other: [string, string][] = [
      ['foo', 'root'],
      ['foo/bar', 'nested'],
    ];
    const rows = buildLabelDisplayRows([], other, false);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ groupId: 'foo', type: 'label-group' });
  });

  it('groups Owner with owner/yifat multi-value style keys', () => {
    const other: [string, string][] = [
      ['Owner', 'Stefan'],
      ['owner/yifat', 'Yifat'],
    ];
    const rows = buildLabelDisplayRows([], other, false);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ groupId: 'owner', type: 'label-group' });
  });

  it('appends the system row when showSystem is true', () => {
    const system: [string, string][] = [['vm.kubevirt.io/name', 'vm1']];
    const other: [string, string][] = [['app', 'web']];
    const rows = buildLabelDisplayRows(system, other, true);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ type: 'label' });
    expect(rows[1]).toMatchObject({ keys: system, type: 'system' });
  });
});
