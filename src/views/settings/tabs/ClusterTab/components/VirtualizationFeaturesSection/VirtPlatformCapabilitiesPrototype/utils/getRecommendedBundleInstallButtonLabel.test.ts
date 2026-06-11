import { TFunction } from 'i18next';

import {
  getRecommendedBundleInstallButtonLabel,
  getRecommendedBundleInstallSummaryLabel,
} from './getRecommendedBundleInstallButtonLabel';
import { CapabilityInventoryItem } from './types';

const t = ((key: string, options?: Record<string, number | string>) => {
  if (key === '{{installed}} out of {{total}} installed' && options) {
    return `${options.installed} out of ${options.total} installed`;
  }

  return key;
}) as TFunction;

const buildItem = (
  installStatus: CapabilityInventoryItem['installStatus'],
): CapabilityInventoryItem =>
  ({
    installStatus,
  } as CapabilityInventoryItem);

describe('getRecommendedBundleInstallButtonLabel', () => {
  it('returns Install bundle when every feature is missing', () => {
    expect(
      getRecommendedBundleInstallButtonLabel(t, [buildItem('missing'), buildItem('missing')]),
    ).toBe('Install bundle');
  });

  it('returns Install missing when exactly one feature is missing', () => {
    expect(
      getRecommendedBundleInstallButtonLabel(t, [
        buildItem('healthy'),
        buildItem('missing'),
        buildItem('healthy'),
      ]),
    ).toBe('Install missing');
  });

  it('returns Install all missing when multiple features are missing', () => {
    expect(
      getRecommendedBundleInstallButtonLabel(t, [
        buildItem('healthy'),
        buildItem('missing'),
        buildItem('missing'),
      ]),
    ).toBe('Install all missing');
  });

  it('returns Bundle installed when nothing is missing', () => {
    expect(getRecommendedBundleInstallButtonLabel(t, [buildItem('healthy')])).toBe(
      'Bundle installed',
    );
  });
});

describe('getRecommendedBundleInstallSummaryLabel', () => {
  it('returns installed feature count out of total', () => {
    expect(
      getRecommendedBundleInstallSummaryLabel(t, [
        buildItem('healthy'),
        buildItem('healthy'),
        buildItem('missing'),
        buildItem('installing'),
      ]),
    ).toBe('2 out of 4 installed');
  });
});
