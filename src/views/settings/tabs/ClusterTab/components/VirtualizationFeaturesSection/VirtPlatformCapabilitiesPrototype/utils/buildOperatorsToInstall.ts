import {
  OperatorsToInstall,
  VirtualizationFeatureOperators,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';

export const buildOperatorsToInstall = (
  operators: VirtualizationFeatureOperators[],
): OperatorsToInstall =>
  filterBundleOperatorNames(operators).reduce(
    (acc, operator) => ({ ...acc, [operator]: true }),
    {} as OperatorsToInstall,
  );
