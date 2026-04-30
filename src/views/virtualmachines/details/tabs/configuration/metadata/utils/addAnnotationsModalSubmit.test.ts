import { TFunction } from 'react-i18next';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';

import { buildAnnotationsFromModalRows } from './addAnnotationsModalSubmit';

const t = ((key: string, opts?: { key?: string }) => {
  if (opts?.key !== undefined) {
    return `${key}:${opts.key}`;
  }
  return key;
}) as TFunction;

const vm = { metadata: { annotations: { keep: 'yes' } } } as unknown as V1VirtualMachine;

describe('buildAnnotationsFromModalRows', () => {
  it('merges new keys and keeps existing annotations', () => {
    const result = buildAnnotationsFromModalRows(t, vm, [{ key: 'new', value: 'v' }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.annotations.keep).toBe('yes');
      expect(result.annotations.new).toBe('v');
      expect(result.overwrites).toEqual([]);
    }
  });

  it('reports overwrites when the key already exists with a different value', () => {
    const result = buildAnnotationsFromModalRows(t, vm, [{ key: 'keep', value: 'no' }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.annotations.keep).toBe('no');
      expect(result.overwrites).toEqual([{ key: 'keep', newValue: 'no', previousValue: 'yes' }]);
    }
  });

  it('does not report overwrite when the value is unchanged', () => {
    const result = buildAnnotationsFromModalRows(t, vm, [{ key: 'keep', value: 'yes' }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.overwrites).toEqual([]);
    }
  });

  it('rejects duplicate keys in the form', () => {
    const result = buildAnnotationsFromModalRows(t, vm, [
      { key: 'a', value: '1' },
      { key: 'a', value: '2' },
    ]);
    expect(result.ok).toBe(false);
  });
});
