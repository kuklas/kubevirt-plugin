import { NMSTATE_OPERATOR_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';

import { getOperatorRecommendationRevision } from './getOperatorRecommendationRevision';

describe('getOperatorRecommendationRevision', () => {
  it('returns a stable revision for NMState in host network management', () => {
    const revision = getOperatorRecommendationRevision('host-network', NMSTATE_OPERATOR_NAME);

    expect(revision).toContain('host-network');
    expect(revision).toContain(NMSTATE_OPERATOR_NAME);
    expect(revision).toContain('nmstate-operator@');
  });
});
