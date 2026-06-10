import { TFunction } from 'i18next';

import {
  getCapabilityFeatureInlineInstallActionLabel,
  getCapabilityFeatureKebabInstallActionLabel,
  hasPartialCapabilityOperatorInstall,
} from './getCapabilityFeatureInstallActionLabel';

const t = ((key: string) => key) as TFunction;

describe('getCapabilityFeatureInstallActionLabel', () => {
  const overview = {
    alternativeCount: 0,
    installedCount: 0,
    missingCount: 3,
    totalCount: 3,
  };

  it('uses inline install-all label when no operators are installed yet', () => {
    expect(getCapabilityFeatureInlineInstallActionLabel(overview, 3, t)).toBe('Install all');
    expect(getCapabilityFeatureKebabInstallActionLabel(overview, 3, t)).toBeNull();
  });

  it('uses install-missing label for partial install', () => {
    const partial = { ...overview, installedCount: 1, missingCount: 2 };

    expect(getCapabilityFeatureInlineInstallActionLabel(partial, 2, t)).toBe('Install all missing');
    expect(getCapabilityFeatureKebabInstallActionLabel(partial, 2, t)).toBe('Install all missing');
    expect(hasPartialCapabilityOperatorInstall(partial)).toBe(true);
  });

  it('returns null when there is nothing to install', () => {
    const installed = { ...overview, installedCount: 3, missingCount: 0 };

    expect(getCapabilityFeatureInlineInstallActionLabel(installed, 0, t)).toBeNull();
    expect(getCapabilityFeatureKebabInstallActionLabel(installed, 0, t)).toBeNull();
  });
});
