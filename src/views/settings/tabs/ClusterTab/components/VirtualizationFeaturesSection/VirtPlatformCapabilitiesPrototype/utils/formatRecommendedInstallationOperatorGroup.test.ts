import { formatRecommendedInstallationOperatorGroup } from './formatRecommendedInstallationOperatorGroup';

describe('formatRecommendedInstallationOperatorGroup', () => {
  it('returns a single line when the only operator matches the feature title', () => {
    expect(
      formatRecommendedInstallationOperatorGroup({
        operators: ['Migration Toolkit for Virtualization'],
        title: 'Migration Toolkit for Virtualization',
      }),
    ).toBe('Migration Toolkit for Virtualization');
  });

  it('joins multiple operators on one line', () => {
    expect(
      formatRecommendedInstallationOperatorGroup({
        operators: ['Descheduler', 'MetalLB'],
        title: 'Load balancing',
      }),
    ).toBe('Load balancing — Descheduler, MetalLB');
  });

  it('includes a distinct single operator on one line', () => {
    expect(
      formatRecommendedInstallationOperatorGroup({
        operators: ['Host network management (NMState)'],
        title: 'Host network management',
      }),
    ).toBe('Host network management — Host network management (NMState)');
  });
});
