import { TFunction } from 'i18next';

import {
  filterRecommendedBundleFeatureSummaries,
  getRecommendedBundleInstallFilterCounts,
} from './filterRecommendedBundleFeatureSummaries';
import { BundleFeatureSummary } from './getBundleFeatureSummaries';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const buildSummary = (
  id: string,
  installStatus: CapabilityInventoryItem['installStatus'],
  title: string,
): BundleFeatureSummary =>
  ({
    capability: {
      description: title,
      helpBody: '',
      id,
      installStatus,
      operators: [],
      title,
    },
    operatorLabels: [],
    operatorNames: [],
  } as BundleFeatureSummary);

describe('filterRecommendedBundleFeatureSummaries', () => {
  const featureSummaries = [
    buildSummary('load-balancing', 'healthy', 'Load balancing'),
    buildSummary('high-availability', 'missing', 'High availability'),
  ];

  it('counts installed and not installed features', () => {
    expect(getRecommendedBundleInstallFilterCounts(featureSummaries)).toEqual({
      all: 2,
      installed: 1,
      notInstalled: 1,
    });
  });

  it('filters by installation status and search', () => {
    expect(
      filterRecommendedBundleFeatureSummaries(featureSummaries, 'high', 'not-installed', t).map(
        ({ capability }) => capability.id,
      ),
    ).toEqual(['high-availability']);
  });
});
