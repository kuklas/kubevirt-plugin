import { TFunction } from 'i18next';

import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { getOperatorCatalogCardPhaseDisplay } from './getOperatorCatalogCardPhaseDisplay';

const t = ((key: string) => key) as TFunction;

const healthyRow = {
  label: 'Cluster observability',
  operatorName: 'cluster-observability-operator',
  status: 'healthy',
  usingAlternativeSolution: false,
} as CapabilityOperatorRow;

describe('getOperatorCatalogCardPhaseDisplay', () => {
  it('returns Succeeded with Up to date for healthy demo operators', () => {
    expect(
      getOperatorCatalogCardPhaseDisplay({
        isLiveScenario: false,
        lifecycleDisplay: {
          lifecycleStatus: 'up-to-date',
          updatePlan: null,
          version: '1.1.0',
        },
        operatorRow: healthyRow,
        t,
      }),
    ).toEqual({
      phaseText: 'Succeeded',
      subtitle: 'Up to date',
      variant: 'success',
    });
  });

  it('returns Succeeded with Update available when lifecycle has an update', () => {
    expect(
      getOperatorCatalogCardPhaseDisplay({
        isLiveScenario: false,
        lifecycleDisplay: {
          lifecycleStatus: 'update-available',
          updatePlan: null,
          version: '1.1.0',
        },
        operatorRow: healthyRow,
        t,
      }),
    ).toEqual({
      phaseText: 'Succeeded',
      subtitle: 'Update available',
      variant: 'success',
    });
  });

  it('returns Installing without a subtitle while installation is in progress', () => {
    expect(
      getOperatorCatalogCardPhaseDisplay({
        isLiveScenario: false,
        lifecycleDisplay: {
          lifecycleStatus: 'none',
          updatePlan: null,
          version: null,
        },
        operatorRow: {
          ...healthyRow,
          status: 'installing',
        },
        t,
      }),
    ).toEqual({
      phaseText: 'Installing',
      subtitle: null,
      variant: 'info',
    });
  });
});
