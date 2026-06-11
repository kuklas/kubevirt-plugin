import {
  getAllBundleOperatorsFromFeatures,
  getCapabilityBundleCheckboxCheckedState,
  getSelectedBundleOperators,
  isAllBundleOperatorsSelected,
  isCapabilityFullyInstalled,
  isCapabilityFullySelected,
  isCapabilityPartiallySelected,
  isFeatureFullySelected,
  setAllBundleOperatorsSelection,
  setCapabilitySelection,
  setFeatureSelection,
  setFilteredBundleOperatorsSelection,
  setOperatorSelection,
} from './advancedBundleSelection';
import { BundleFeatureSummary } from './getBundleFeatureSummaries';

const loadBalancingFeature: BundleFeatureSummary = {
  capability: {
    description: '',
    id: 'load-balancing',
    operators: ['cluster-kube-descheduler-operator', 'metallb-operator'],
    title: 'Load balancing',
  } as BundleFeatureSummary['capability'],
  operatorLabels: ['Descheduler', 'MetalLB'],
  operatorNames: ['cluster-kube-descheduler-operator', 'metallb-operator'],
};

describe('advancedBundleSelection', () => {
  it('tracks selected operators', () => {
    const selection = setOperatorSelection({}, 'metallb-operator', true);

    expect(getSelectedBundleOperators(selection)).toEqual(['metallb-operator']);
    expect(isFeatureFullySelected(loadBalancingFeature, selection)).toBe(false);
  });

  it('selects and clears all operators for a feature', () => {
    const selected = setFeatureSelection({}, loadBalancingFeature, true);

    expect(isFeatureFullySelected(loadBalancingFeature, selected)).toBe(true);
    expect(isCapabilityFullySelected(loadBalancingFeature.capability, selected)).toBe(true);
    expect(getSelectedBundleOperators(selected)).toEqual(loadBalancingFeature.operatorNames);

    const cleared = setFeatureSelection(selected, loadBalancingFeature, false);

    expect(getSelectedBundleOperators(cleared)).toEqual([]);
  });

  it('selects and clears all operators for a capability inventory item', () => {
    const selected = setCapabilitySelection({}, loadBalancingFeature.capability, true);

    expect(isCapabilityFullySelected(loadBalancingFeature.capability, selected)).toBe(true);
    expect(getSelectedBundleOperators(selected)).toEqual(loadBalancingFeature.operatorNames);

    const cleared = setCapabilitySelection(selected, loadBalancingFeature.capability, false);

    expect(getSelectedBundleOperators(cleared)).toEqual([]);
  });

  it('selects and clears all operators across features', () => {
    const storageFeature: BundleFeatureSummary = {
      ...loadBalancingFeature,
      capability: {
        ...loadBalancingFeature.capability,
        id: 'local-storage',
        operators: ['local-storage-operator'],
        title: 'Storage',
      },
      operatorLabels: ['Local storage'],
      operatorNames: ['local-storage-operator'],
    };
    const features = [loadBalancingFeature, storageFeature];

    const selected = setAllBundleOperatorsSelection(features, true);

    expect(isAllBundleOperatorsSelected(features, selected)).toBe(true);
    expect(getSelectedBundleOperators(selected)).toEqual(
      getAllBundleOperatorsFromFeatures(features),
    );

    const cleared = setAllBundleOperatorsSelection(features, false);

    expect(getSelectedBundleOperators(cleared)).toEqual([]);
  });

  it('selects filtered operators without clearing other selections', () => {
    const storageFeature: BundleFeatureSummary = {
      ...loadBalancingFeature,
      capability: {
        ...loadBalancingFeature.capability,
        id: 'local-storage',
        operators: ['local-storage-operator'],
        title: 'Storage',
      },
      operatorLabels: ['Local storage'],
      operatorNames: ['local-storage-operator'],
    };

    const selected = setFilteredBundleOperatorsSelection(
      { 'local-storage-operator': true },
      [loadBalancingFeature],
      true,
    );

    expect(selected).toEqual({
      'cluster-kube-descheduler-operator': true,
      'local-storage-operator': true,
      'metallb-operator': true,
    });

    const cleared = setFilteredBundleOperatorsSelection(selected, [storageFeature], false);

    expect(getSelectedBundleOperators(cleared)).toEqual([
      'cluster-kube-descheduler-operator',
      'metallb-operator',
    ]);
  });

  it('only selects missing operators when selectableOperatorNames is provided', () => {
    const partialFeature: BundleFeatureSummary = {
      ...loadBalancingFeature,
      selectableOperatorNames: ['metallb-operator'],
    };

    const selected = setFeatureSelection({}, partialFeature, true);

    expect(getSelectedBundleOperators(selected)).toEqual(['metallb-operator']);
    expect(isFeatureFullySelected(partialFeature, selected)).toBe(true);
  });

  it('reports partial selection for partially selected missing operators', () => {
    const partialFeature: BundleFeatureSummary = {
      ...loadBalancingFeature,
      selectableOperatorNames: ['cluster-kube-descheduler-operator', 'metallb-operator'],
    };
    const selection = setOperatorSelection({}, 'metallb-operator', true);

    expect(
      isCapabilityPartiallySelected(
        partialFeature.capability,
        selection,
        partialFeature.selectableOperatorNames,
      ),
    ).toBe(true);
    expect(
      getCapabilityBundleCheckboxCheckedState(
        partialFeature.capability,
        selection,
        partialFeature.selectableOperatorNames ?? [],
      ),
    ).toBeNull();
  });

  it('treats features with no missing operators as fully installed', () => {
    const installedFeature: BundleFeatureSummary = {
      ...loadBalancingFeature,
      selectableOperatorNames: [],
    };

    expect(isCapabilityFullyInstalled(installedFeature.selectableOperatorNames ?? [])).toBe(true);
    expect(isFeatureFullySelected(installedFeature, {})).toBe(false);
  });
});
