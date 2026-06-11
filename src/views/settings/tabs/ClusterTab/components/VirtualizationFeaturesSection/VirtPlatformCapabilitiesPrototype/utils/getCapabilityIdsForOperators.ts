import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityId } from './capabilityIds';
import { PlatformCapabilityDefinition } from './types';

export const getCapabilityIdsForOperators = (
  definitions: PlatformCapabilityDefinition[],
  operatorNames: VirtualizationFeatureOperators[],
): CapabilityId[] => {
  const operatorSet = new Set(operatorNames);

  return definitions
    .filter((definition) =>
      definition.operators.some((operatorName) => operatorSet.has(operatorName)),
    )
    .map((definition) => definition.id);
};
