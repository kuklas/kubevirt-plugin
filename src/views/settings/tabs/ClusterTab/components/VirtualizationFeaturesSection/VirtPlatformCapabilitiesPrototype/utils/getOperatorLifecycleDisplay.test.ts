import { InstallPlanApproval, SubscriptionState } from '@overview/utils/types';

import {
  getOperatorLifecycleDisplay,
  getOperatorUpdatePlanLabel,
} from './getOperatorLifecycleDisplay';

const t = ((key: string, options?: Record<string, unknown>) => {
  if (options) {
    return Object.entries(options).reduce(
      (result, [name, value]) => result.replace(`{{${name}}}`, String(value)),
      key,
    );
  }

  return key;
}) as Parameters<typeof getOperatorUpdatePlanLabel>[1];

describe('getOperatorLifecycleDisplay', () => {
  it('returns demo lifecycle data for installed operators', () => {
    const display = getOperatorLifecycleDisplay({
      isLiveScenario: false,
      operatorInstallStatus: 'healthy',
      operatorName: 'node-healthcheck-operator',
    });

    expect(display.lifecycleStatus).toBe('update-available');
    expect(display.version).toBe('3.0.0');
    expect(display.updatePlan).toBe(InstallPlanApproval.Manual);
  });

  it('returns demo lifecycle data for other installed operators', () => {
    const display = getOperatorLifecycleDisplay({
      isLiveScenario: false,
      operatorInstallStatus: 'healthy',
      operatorName: 'metallb-operator',
    });

    expect(display.lifecycleStatus).toBe('up-to-date');
    expect(display.version).toBe('4.18.0');
    expect(display.updatePlan).toBe(InstallPlanApproval.Manual);
  });

  it('returns empty lifecycle data for missing operators in demo', () => {
    const display = getOperatorLifecycleDisplay({
      isLiveScenario: false,
      operatorInstallStatus: 'missing',
      operatorName: 'node-healthcheck-operator',
    });

    expect(display.lifecycleStatus).toBe('none');
    expect(display.version).toBeNull();
    expect(display.updatePlan).toBeNull();
  });

  it('hides lifecycle badges while an operator is installing in demo', () => {
    const display = getOperatorLifecycleDisplay({
      isLiveScenario: false,
      operatorInstallStatus: 'installing',
      operatorName: 'node-healthcheck-operator',
    });

    expect(display.lifecycleStatus).toBe('none');
    expect(display.version).toBe('3.0.0');
    expect(display.updatePlan).toBe(InstallPlanApproval.Manual);
  });

  it('maps live subscription data when available', () => {
    const display = getOperatorLifecycleDisplay({
      isLiveScenario: true,
      operatorInstallStatus: 'healthy',
      operatorItem: {
        name: 'Node Health Check Operator',
        obj: {} as never,
        subscription: {
          apiVersion: 'operators.coreos.com/v1alpha1',
          kind: 'Subscription',
          metadata: { name: 'nhc', namespace: 'openshift-operators' },
          spec: {
            installPlanApproval: InstallPlanApproval.Manual,
            name: 'node-healthcheck-operator',
            source: 'redhat-operators',
          },
          status: {
            currentCSV: 'node-healthcheck-operator.v2.0.0',
            installedCSV: 'node-healthcheck-operator.v1.0.0',
            lastUpdated: '2025-06-13T10:28:00Z',
            state: SubscriptionState.SubscriptionStateUpgradeAvailable,
          },
        },
        uid: 'uid',
        version: '1.0.0',
      },
      operatorName: 'node-healthcheck-operator',
    });

    expect(display.lifecycleStatus).toBe('update-available');
    expect(display.version).toBe('1.0.0');
    expect(display.updatePlan).toBe(InstallPlanApproval.Manual);
  });
});

describe('getOperatorUpdatePlanLabel', () => {
  it('returns translated update plan labels', () => {
    expect(getOperatorUpdatePlanLabel(InstallPlanApproval.Manual, t)).toBe('Manual');
    expect(getOperatorUpdatePlanLabel(InstallPlanApproval.Automatic, t)).toBe('Automatic');
    expect(getOperatorUpdatePlanLabel(null, t)).toBeNull();
  });
});
