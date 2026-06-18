import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';
import { isCapabilityOperatorInstallIncomplete } from './isCapabilityOperatorInstallIncomplete';

const healthyOverview = (
  overrides: Partial<CapabilityOperatorOverview> = {},
): CapabilityOperatorOverview => ({
  alternativeCount: 0,
  failedCount: 0,
  installedCount: 1,
  installingCount: 0,
  missingCount: 0,
  status: 'healthy',
  totalCount: 1,
  ...overrides,
});

describe('isCapabilityOperatorInstallIncomplete', () => {
  it('returns false when all operators are satisfied', () => {
    expect(isCapabilityOperatorInstallIncomplete(healthyOverview())).toBe(false);
  });

  it('returns true when operators are missing', () => {
    expect(
      isCapabilityOperatorInstallIncomplete(
        healthyOverview({ installedCount: 0, missingCount: 1, status: 'missing' }),
      ),
    ).toBe(true);
  });

  it('returns true when operators are installing or failed', () => {
    expect(isCapabilityOperatorInstallIncomplete(healthyOverview({ installingCount: 1 }))).toBe(
      true,
    );
    expect(isCapabilityOperatorInstallIncomplete(healthyOverview({ failedCount: 1 }))).toBe(true);
  });
});
