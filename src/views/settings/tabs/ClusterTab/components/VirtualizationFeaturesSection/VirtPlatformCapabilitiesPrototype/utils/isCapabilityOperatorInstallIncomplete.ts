import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';

export const isCapabilityOperatorInstallIncomplete = (
  overview: CapabilityOperatorOverview,
): boolean => {
  const satisfied = overview.installedCount + overview.alternativeCount;

  return (
    overview.failedCount > 0 || overview.installingCount > 0 || satisfied < overview.totalCount
  );
};
