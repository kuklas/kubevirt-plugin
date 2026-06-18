import {
  getFeatureConfigurationPolicyRollup,
  getOperatorConfigurationPolicy,
} from './getFeatureConfigurationPolicyRollup';
import { CapabilityInventoryItem } from './types';

const baseCapability = (
  overrides: Partial<CapabilityInventoryItem> = {},
): CapabilityInventoryItem => ({
  autopilotEnabled: true,
  description: '',
  helpBody: '',
  id: 'load-balancing',
  installStatus: 'healthy',
  operators: ['cluster-kube-descheduler-operator', 'metallb-operator'],
  title: 'Load balancing',
  ...overrides,
});

describe('getFeatureConfigurationPolicyRollup', () => {
  it('returns recommended when all operators use recommended configuration', () => {
    expect(getFeatureConfigurationPolicyRollup(baseCapability(), {})).toBe('recommended');
  });

  it('returns manual when all operators use custom configuration', () => {
    const disabledOperators = {
      'cluster-kube-descheduler-operator': true,
      'metallb-operator': true,
    };

    expect(getFeatureConfigurationPolicyRollup(baseCapability(), disabledOperators)).toBe('manual');
  });

  it('returns mixed when operators use different configuration policies', () => {
    const disabledOperators = {
      'cluster-kube-descheduler-operator': true,
    };

    expect(getFeatureConfigurationPolicyRollup(baseCapability(), disabledOperators)).toBe('mixed');
  });

  it('returns manual when the feature is opted out of recommended configuration', () => {
    expect(
      getFeatureConfigurationPolicyRollup(baseCapability({ autopilotEnabled: false }), {}),
    ).toBe('manual');
  });
});

describe('getOperatorConfigurationPolicy', () => {
  it('returns manual when the operator is opted out', () => {
    expect(
      getOperatorConfigurationPolicy(baseCapability(), 'cluster-kube-descheduler-operator', {
        'cluster-kube-descheduler-operator': true,
      }),
    ).toBe('manual');
  });
});
