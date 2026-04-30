import {
  countLabelGroupSlotsOnMap,
  findExistingLabelKeyCaseVariantOnVm,
} from './labelCaseVariantOnVm';

describe('findExistingLabelKeyCaseVariantOnVm', () => {
  it('returns the existing key when casing differs', () => {
    expect(findExistingLabelKeyCaseVariantOnVm({ Owner: 'x' }, 'owner')).toBe('Owner');
    expect(findExistingLabelKeyCaseVariantOnVm({ owner: 'x' }, 'Owner')).toBe('owner');
  });

  it('returns undefined when there is no case-only variant', () => {
    expect(findExistingLabelKeyCaseVariantOnVm({ Owner: 'x' }, 'Owner')).toBeUndefined();
    expect(findExistingLabelKeyCaseVariantOnVm({ team: 'x' }, 'owner')).toBeUndefined();
  });
});

describe('countLabelGroupSlotsOnMap', () => {
  it('counts bare logical key and lowercase-prefixed suffixed keys', () => {
    expect(countLabelGroupSlotsOnMap({ Owner: 'a', 'owner/y': 'b' }, 'Owner')).toBe(2);
  });

  it('does not count a different bare key that only matches when lowercased', () => {
    expect(countLabelGroupSlotsOnMap({ owner: 'b', Owner: 'a' }, 'Owner')).toBe(1);
  });
});
