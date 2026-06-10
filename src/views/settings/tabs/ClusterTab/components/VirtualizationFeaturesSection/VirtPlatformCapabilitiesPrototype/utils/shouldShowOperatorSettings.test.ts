import { DESCHEDULER_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { shouldShowOperatorSettings } from './shouldShowOperatorSettings';
import { CapabilityInventoryItem } from './types';

const capability = {
  autopilotEnabled: true,
  id: 'load-balancing',
  installStatus: 'healthy',
} as CapabilityInventoryItem;

describe('shouldShowOperatorSettings', () => {
  it('shows settings for a managed descheduler operator', () => {
    expect(shouldShowOperatorSettings(DESCHEDULER_OPERATOR_NAME, 'healthy', capability, true)).toBe(
      true,
    );
  });

  it('hides settings when the operator is opted out', () => {
    expect(
      shouldShowOperatorSettings(DESCHEDULER_OPERATOR_NAME, 'healthy', capability, false),
    ).toBe(false);
  });

  it('hides settings when the operator is not installed', () => {
    expect(shouldShowOperatorSettings(DESCHEDULER_OPERATOR_NAME, 'missing', capability, true)).toBe(
      false,
    );
  });

  it('shows settings in the operator bundle layout without autopilot', () => {
    expect(
      shouldShowOperatorSettings(DESCHEDULER_OPERATOR_NAME, 'healthy', capability, false, {
        copyVariant: 'operators-only',
        isLiveScenario: false,
        scenario: { operatorAdditionalConfigPending: [DESCHEDULER_OPERATOR_NAME] },
      }),
    ).toBe(true);
  });

  it('hides settings for operators not listed on a restricted demo scenario', () => {
    expect(
      shouldShowOperatorSettings(DESCHEDULER_OPERATOR_NAME, 'healthy', capability, false, {
        copyVariant: 'operators-only',
        isLiveScenario: false,
        scenario: { operatorAdditionalConfigPending: [] },
      }),
    ).toBe(false);
  });
});
