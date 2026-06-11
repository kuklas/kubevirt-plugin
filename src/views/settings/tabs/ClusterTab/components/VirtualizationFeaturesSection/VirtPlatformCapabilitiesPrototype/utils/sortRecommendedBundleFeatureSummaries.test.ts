import { BundleFeatureSummary } from './getBundleFeatureSummaries';
import { sortRecommendedBundleFeatureSummaries } from './sortRecommendedBundleFeatureSummaries';
import { CapabilityInventoryItem } from './types';

const buildFeatureSummary = (
  id: string,
  installStatus: CapabilityInventoryItem['installStatus'],
  title: string,
): BundleFeatureSummary =>
  ({
    capability: {
      id,
      installStatus,
      title,
    },
    operatorLabels: [],
    operatorNames: [],
  } as BundleFeatureSummary);

describe('sortRecommendedBundleFeatureSummaries', () => {
  it('places not installed features first', () => {
    const featureSummaries = [
      buildFeatureSummary('local-storage', 'healthy', 'Storage on local disks'),
      buildFeatureSummary('high-availability', 'missing', 'High availability'),
      buildFeatureSummary('load-balancing', 'healthy', 'Load balancing'),
      buildFeatureSummary('vm-migration', 'missing', 'Migrate VMs'),
    ];

    expect(
      sortRecommendedBundleFeatureSummaries(featureSummaries).map(
        ({ capability }) => capability.id,
      ),
    ).toEqual(['high-availability', 'vm-migration', 'load-balancing', 'local-storage']);
  });
});
