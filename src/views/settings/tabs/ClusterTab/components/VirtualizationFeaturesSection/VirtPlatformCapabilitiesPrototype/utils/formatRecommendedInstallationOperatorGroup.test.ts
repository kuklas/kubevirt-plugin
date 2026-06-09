import { formatRecommendedInstallationOperatorGroup } from './formatRecommendedInstallationOperatorGroup';

describe('formatRecommendedInstallationOperatorGroup', () => {
  it('includes a distinct single operator on one line when titles differ', () => {
    expect(
      formatRecommendedInstallationOperatorGroup({
        operators: ['Migration Toolkit for Virtualization'],
        title: 'Migrate VMs to OpenShift',
      }),
    ).toBe('Migrate VMs to OpenShift — Migration Toolkit for Virtualization');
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
