import { TFunction } from 'i18next';

import { getBundleInstallButtonLabel } from './getBundleInstallButtonLabel';

const t = ((key: string) => key) as TFunction;

describe('getBundleInstallButtonLabel', () => {
  it('returns Install bundle when nothing is installed yet', () => {
    expect(getBundleInstallButtonLabel(t, 0, 11, true)).toBe('Install bundle');
  });

  it('returns Install all missing when some features are installed', () => {
    expect(getBundleInstallButtonLabel(t, 2, 11, true)).toBe('Install all missing');
  });

  it('returns Bundle installed when all features are installed', () => {
    expect(getBundleInstallButtonLabel(t, 11, 11, true)).toBe('Bundle installed');
  });

  it('returns undefined when the layout uses Install recommended', () => {
    expect(getBundleInstallButtonLabel(t, 0, 11, false)).toBeUndefined();
  });
});
