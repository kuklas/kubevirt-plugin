import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

/** Operators delivered by HyperConverged — not listed as separate bundle operators. */
export const HYPERCONVERGED_OPERATOR_PACKAGE = 'kubevirt-hyperconverged';

export const isHyperconvergedOperatorPackage = (operatorName: string): boolean =>
  operatorName === HYPERCONVERGED_OPERATOR_PACKAGE;

export const filterBundleOperatorNames = (
  operatorNames: VirtualizationFeatureOperators[],
): VirtualizationFeatureOperators[] =>
  operatorNames.filter((name) => !isHyperconvergedOperatorPackage(name));
