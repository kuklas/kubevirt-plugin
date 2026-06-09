import { isPerAssetManagementEnabled } from './isPerAssetManagementEnabled';
import { CapabilityInventoryItem } from './types';

const capability = (
  installStatus: CapabilityInventoryItem['installStatus'],
): CapabilityInventoryItem =>
  ({
    autopilotEnabled: true,
    id: 'vm-migration',
    installStatus,
  } as CapabilityInventoryItem);

describe('isPerAssetManagementEnabled', () => {
  it('uses operator install status when provided', () => {
    expect(isPerAssetManagementEnabled(capability('missing'), true, 'healthy')).toBe(true);
    expect(isPerAssetManagementEnabled(capability('healthy'), true, 'missing')).toBe(false);
  });

  it('falls back to capability install status', () => {
    expect(isPerAssetManagementEnabled(capability('healthy'), true)).toBe(true);
    expect(isPerAssetManagementEnabled(capability('missing'), true)).toBe(false);
  });

  it('requires enforcement and operator management to be enabled', () => {
    expect(isPerAssetManagementEnabled(capability('healthy'), false, 'healthy')).toBe(false);
    expect(
      isPerAssetManagementEnabled({ ...capability('healthy'), autopilotEnabled: false }, true),
    ).toBe(false);
  });
});
