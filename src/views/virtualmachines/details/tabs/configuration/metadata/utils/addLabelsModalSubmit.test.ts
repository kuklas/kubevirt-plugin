import { TFunction } from 'react-i18next';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';

import { buildLabelsFromModalRows } from './addLabelsModalSubmit';

const t = ((key: string, opts?: { key?: string }) => {
  if (opts?.key !== undefined) {
    return `${key}:${opts.key}`;
  }
  return key;
}) as TFunction;

const vm = { metadata: { labels: { existing: 'keep' } } } as unknown as V1VirtualMachine;

describe('buildLabelsFromModalRows', () => {
  it('encodes duplicate logical keys as bare key plus suffixed keys (Kubernetes map)', () => {
    const result = buildLabelsFromModalRows(t, vm, [
      { key: 'Owner', value: 'Stefan' },
      { key: 'Owner', value: 'Yifat' },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.labels.Owner).toBe('Stefan');
      expect(result.labels['owner/yifat']).toBe('Yifat');
      expect(result.labels.existing).toBe('keep');
      expect(result.overwrites).toEqual([]);
    }
  });

  it('reports overwrites when a physical key already exists with a different value', () => {
    const vmWithOwner = {
      metadata: { labels: { existing: 'keep', Owner: 'nope' } },
    } as unknown as V1VirtualMachine;
    const result = buildLabelsFromModalRows(t, vmWithOwner, [{ key: 'Owner', value: 'yes' }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.labels.Owner).toBe('yes');
      expect(result.overwrites).toEqual([
        { newValue: 'yes', physicalKey: 'Owner', previousValue: 'nope' },
      ]);
    }
  });

  it('does not report overwrite when the value is unchanged', () => {
    const vmWithOwner = {
      metadata: { labels: { Owner: 'same' } },
    } as unknown as V1VirtualMachine;
    const result = buildLabelsFromModalRows(t, vmWithOwner, [{ key: 'Owner', value: 'same' }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.overwrites).toEqual([]);
    }
  });

  it('rejects duplicate logical keys when the key contains a slash', () => {
    const result = buildLabelsFromModalRows(t, vm, [
      { key: 'app/part', value: 'a' },
      { key: 'app/part', value: 'b' },
    ]);
    expect(result.ok).toBe(false);
  });

  it('rejects when no rows contribute a key-value pair', () => {
    const result = buildLabelsFromModalRows(t, vm, [{ key: '', value: '' }]);
    expect(result.ok).toBe(false);
  });

  it('merges case-variant key into existing by default (adds suffixed physical key)', () => {
    const vmOwner = { metadata: { labels: { Owner: 'Stefan' } } } as unknown as V1VirtualMachine;
    const result = buildLabelsFromModalRows(t, vmOwner, [{ key: 'owner', value: 'Yifat' }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.labels.Owner).toBe('Stefan');
      expect(result.labels['owner/yifat']).toBe('Yifat');
    }
  });

  it('keeps a separate Kubernetes key when case-variant resolution is separate-key', () => {
    const vmOwner = { metadata: { labels: { Owner: 'Stefan' } } } as unknown as V1VirtualMachine;
    const result = buildLabelsFromModalRows(t, vmOwner, [
      { caseVariantResolution: 'separate-key', key: 'owner', value: 'Other' },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.labels.Owner).toBe('Stefan');
      expect(result.labels.owner).toBe('Other');
    }
  });

  it('applies bare overwrite before additive rows for the same logical key', () => {
    const vmOwner = { metadata: { labels: { Owner: 'old' } } } as unknown as V1VirtualMachine;
    const result = buildLabelsFromModalRows(t, vmOwner, [
      { key: 'Owner', value: 'new' },
      { key: 'owner', value: 'extra' },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.labels.Owner).toBe('new');
      expect(result.labels['owner/extra']).toBe('extra');
    }
  });
});
