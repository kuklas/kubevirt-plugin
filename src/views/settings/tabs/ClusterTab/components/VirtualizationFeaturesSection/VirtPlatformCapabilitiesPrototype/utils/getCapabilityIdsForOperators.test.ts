import { TFunction } from 'i18next';

import { getPlatformCapabilityDefinitions } from './capabilities';
import { getCapabilityIdsForOperators } from './getCapabilityIdsForOperators';

const t = ((key: string) => key) as TFunction;

describe('getCapabilityIdsForOperators', () => {
  it('returns capability ids that include the given operators', () => {
    const definitions = getPlatformCapabilityDefinitions(t);

    expect(
      getCapabilityIdsForOperators(definitions, [
        'metallb-operator',
        'cluster-kube-descheduler-operator',
      ]),
    ).toEqual(['load-balancing']);
  });
});
