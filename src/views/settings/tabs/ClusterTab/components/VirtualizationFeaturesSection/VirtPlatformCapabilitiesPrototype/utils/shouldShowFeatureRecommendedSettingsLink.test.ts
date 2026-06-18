import { shouldShowFeatureRecommendedSettingsLink } from './getFeatureRecommendedSettingsDisplay';

describe('shouldShowFeatureRecommendedSettingsLink', () => {
  it('returns true when settings need attention', () => {
    expect(shouldShowFeatureRecommendedSettingsLink({ kind: 'out-of-sync' } as never)).toBe(true);
    expect(shouldShowFeatureRecommendedSettingsLink({ kind: 'needs-attention' } as never)).toBe(
      true,
    );
    expect(shouldShowFeatureRecommendedSettingsLink({ kind: 'applying' } as never)).toBe(true);
  });

  it('returns false when settings are healthy or intentionally custom', () => {
    expect(shouldShowFeatureRecommendedSettingsLink({ kind: 'applied' } as never)).toBe(false);
    expect(
      shouldShowFeatureRecommendedSettingsLink({ kind: 'custom-configuration' } as never),
    ).toBe(false);
    expect(shouldShowFeatureRecommendedSettingsLink({ kind: 'not-applicable' } as never)).toBe(
      false,
    );
  });
});
