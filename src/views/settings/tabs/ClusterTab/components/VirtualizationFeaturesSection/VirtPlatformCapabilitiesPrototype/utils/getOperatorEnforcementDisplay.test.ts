import { TFunction } from 'i18next';

import { getOperatorEnforcementDisplay } from './getOperatorEnforcementDisplay';
import { CapabilityInventoryItem } from './types';

const t = ((key: string) => key) as TFunction;

const capability = {
  autopilotEnabled: true,
  id: 'multicluster-engine',
  installStatus: 'healthy',
} as CapabilityInventoryItem;

describe('getOperatorEnforcementDisplay', () => {
  it('returns Managed (1/1) when the operator is installed and managed', () => {
    expect(getOperatorEnforcementDisplay(capability, 'healthy', true, t).managementText).toBe(
      'Managed (1/1)',
    );
  });

  it('returns Manual (0/1) when the operator is opted out', () => {
    expect(getOperatorEnforcementDisplay(capability, 'healthy', false, t).managementText).toBe(
      'Manual (0/1)',
    );
  });

  it('returns Applying (0/1) while the operator is installing', () => {
    expect(getOperatorEnforcementDisplay(capability, 'installing', true, t).managementText).toBe(
      'Applying (0/1)',
    );
  });
});
