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
  it('renders multiple user labels as flat label rows', () => {
    const other: [string, string][] = [
      ['application/part-of', 'store'],
      ['application/component', 'frontend'],
    ];
    const rows = buildLabelDisplayRows([], other, false);
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.type === 'label')).toBe(true);
    expect(rows.map((row) => row.entry[0])).toEqual([
      'application/component',
      'application/part-of',
    ]);
  });

  it('keeps a single user label as a flat label row', () => {
    const other: [string, string][] = [['team', 'alpha']];
    const rows = buildLabelDisplayRows([], other, false);
    expect(rows).toEqual([{ entry: ['team', 'alpha'], type: 'label' }]);
  });

  it('renders bare key and subkeys as separate flat rows', () => {
    const other: [string, string][] = [
      ['foo', 'root'],
      ['foo/bar', 'nested'],
    ];
    const rows = buildLabelDisplayRows([], other, false);
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.type === 'label')).toBe(true);
  });

  it('appends flat system-label rows when showSystem is true', () => {
    const system: [string, string][] = [['vm.kubevirt.io/name', 'vm1']];
    const other: [string, string][] = [['app', 'web']];
    const rows = buildLabelDisplayRows(system, other, true);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ entry: ['app', 'web'], type: 'label' });
    expect(rows[1]).toMatchObject({ entry: system[0], type: 'system-label' });
  });
});
