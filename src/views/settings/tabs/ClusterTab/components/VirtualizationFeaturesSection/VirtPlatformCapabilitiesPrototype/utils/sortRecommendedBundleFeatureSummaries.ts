import { BundleFeatureSummary } from './getBundleFeatureSummaries';

const isNotInstalledFeature = (featureSummary: BundleFeatureSummary): boolean =>
  featureSummary.capability.installStatus === 'missing';

export const sortRecommendedBundleFeatureSummaries = (
  featureSummaries: BundleFeatureSummary[],
): BundleFeatureSummary[] =>
  [...featureSummaries].sort((left, right) => {
    const notInstalledRank =
      Number(isNotInstalledFeature(right)) - Number(isNotInstalledFeature(left));

    if (notInstalledRank !== 0) {
      return notInstalledRank;
    }

    return left.capability.title.localeCompare(right.capability.title);
  });
