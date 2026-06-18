import {
  hidesStopManagingActions,
  usesOperatorBundleInstallChoiceInventory,
  usesOperatorBundleInstallChoiceManagedInventory,
  usesOperatorBundleManagedInventory,
  usesOperatorBundleManagedObjectsPresentation,
  usesOperatorsOnlyCatalogInventory,
  usesOperatorsOnlyInventory,
  usesOperatorsOnlyManagedInventory,
  usesRecommendedFeaturesTabLayout,
} from './inventoryLayoutVariants';
import {
  getCapabilityTableColumnCount,
  getFeatureStatusColumnVariant,
  showsFeatureManagementColumn,
  showsOperatorManagementColumn,
  usesRecommendedConfigurationColumn,
  usesSplitFeatureStatusLayout,
  usesSplitInstalledStatusLayout,
  usesSplitOperatorStatusLayout,
} from './inventoryTableCopyVariant';

describe('inventoryLayoutVariants', () => {
  it('treats operator bundle layouts as recommended features tab layouts', () => {
    expect(usesRecommendedFeaturesTabLayout('operator-bundle')).toBe(true);
    expect(usesRecommendedFeaturesTabLayout('operator-bundle-catalog')).toBe(true);
    expect(usesRecommendedFeaturesTabLayout('operator-bundle-install-choice')).toBe(true);
    expect(usesRecommendedFeaturesTabLayout('operator-bundle-install-choice-managed')).toBe(true);
    expect(usesRecommendedFeaturesTabLayout('operator-bundle-managed')).toBe(true);
    expect(usesRecommendedFeaturesTabLayout('nested-inventory')).toBe(false);
  });

  it('distinguishes operator bundle install choice inventory', () => {
    expect(usesOperatorBundleInstallChoiceInventory('operator-bundle-install-choice')).toBe(true);
    expect(usesOperatorBundleInstallChoiceInventory('operator-bundle-install-choice-managed')).toBe(
      true,
    );
    expect(
      usesOperatorBundleInstallChoiceManagedInventory('operator-bundle-install-choice-managed'),
    ).toBe(true);
    expect(usesOperatorBundleInstallChoiceManagedInventory('operator-bundle-install-choice')).toBe(
      false,
    );
    expect(usesOperatorBundleInstallChoiceInventory('operator-bundle-catalog')).toBe(false);
  });

  it('distinguishes operator bundle table from catalog inventory', () => {
    expect(usesOperatorsOnlyInventory('operator-bundle')).toBe(true);
    expect(usesOperatorsOnlyInventory('operator-bundle-catalog')).toBe(true);
    expect(usesOperatorsOnlyManagedInventory('operator-bundle-catalog')).toBe(false);
    expect(usesOperatorsOnlyCatalogInventory('operator-bundle-catalog')).toBe(true);
    expect(usesOperatorsOnlyCatalogInventory('operator-bundle')).toBe(false);
  });

  it('distinguishes operator bundle from managed operator bundle inventory', () => {
    expect(usesOperatorsOnlyManagedInventory('operator-bundle')).toBe(true);
    expect(usesOperatorsOnlyManagedInventory('operator-bundle-managed')).toBe(false);
    expect(usesOperatorBundleManagedInventory('operator-bundle-managed')).toBe(true);
    expect(usesOperatorBundleManagedInventory('operator-bundle')).toBe(false);
  });

  it('uses recommended configuration for managed object operator bundle layouts', () => {
    expect(usesRecommendedConfigurationColumn('enforcement', 'operator-bundle-managed')).toBe(true);
    expect(
      usesRecommendedConfigurationColumn('enforcement', 'operator-bundle-install-choice-managed'),
    ).toBe(true);
    expect(usesRecommendedConfigurationColumn('enforcement', 'operator-bundle')).toBe(false);
    expect(
      usesRecommendedConfigurationColumn('enforcement', 'operator-bundle-install-choice'),
    ).toBe(false);
    expect(usesRecommendedConfigurationColumn('autopilot', 'operator-bundle-managed')).toBe(false);
  });

  it('uses status and configuration columns on feature rows for operator bundle managed', () => {
    expect(showsFeatureManagementColumn('enforcement', 'operator-bundle-managed')).toBe(false);
    expect(showsOperatorManagementColumn('enforcement', 'operator-bundle-managed')).toBe(true);
    expect(usesSplitFeatureStatusLayout('enforcement', 'operator-bundle-managed')).toBe(true);
    expect(usesSplitFeatureStatusLayout('enforcement', 'operator-bundle')).toBe(false);
    expect(getCapabilityTableColumnCount('enforcement', 'operator-bundle-managed')).toBe(5);
    expect(getFeatureStatusColumnVariant('enforcement', 'operator-bundle-managed')).toBe(
      'status-and-configuration',
    );
  });

  it('uses split installed and operator-only status columns for operator bundle', () => {
    expect(usesSplitOperatorStatusLayout('operators-only', 'operator-bundle')).toBe(true);
    expect(usesSplitOperatorStatusLayout('operators-only', 'operator-bundle-catalog')).toBe(true);
    expect(usesSplitOperatorStatusLayout('operators-only', 'operator-bundle-install-choice')).toBe(
      false,
    );
    expect(usesSplitOperatorStatusLayout('operators-only', 'operator-bundle-managed')).toBe(false);
    expect(usesSplitInstalledStatusLayout('operators-only', 'operator-bundle')).toBe(true);
    expect(usesSplitInstalledStatusLayout('operators-only', 'operator-bundle-catalog')).toBe(true);
    expect(usesSplitInstalledStatusLayout('operators-only', 'operator-bundle-install-choice')).toBe(
      false,
    );
    expect(getCapabilityTableColumnCount('operators-only', 'operator-bundle')).toBe(5);
    expect(getCapabilityTableColumnCount('operators-only', 'operator-bundle-catalog')).toBe(5);
    expect(getFeatureStatusColumnVariant('operators-only', 'operator-bundle')).toBe(
      'operator-only',
    );
    expect(getFeatureStatusColumnVariant('operators-only', 'operator-bundle-catalog')).toBe(
      'operator-only',
    );
  });

  it('hides stop managing actions for operator bundle layouts with managed objects', () => {
    expect(hidesStopManagingActions('operator-bundle-managed')).toBe(true);
    expect(hidesStopManagingActions('operator-bundle-install-choice-managed')).toBe(false);
    expect(hidesStopManagingActions('operator-bundle')).toBe(false);
    expect(hidesStopManagingActions('operator-bundle-install-choice')).toBe(false);
    expect(hidesStopManagingActions('features-configuration-tab')).toBe(false);
  });

  it('groups managed object presentation layouts', () => {
    expect(usesOperatorBundleManagedObjectsPresentation('operator-bundle-managed')).toBe(true);
    expect(
      usesOperatorBundleManagedObjectsPresentation('operator-bundle-install-choice-managed'),
    ).toBe(true);
    expect(usesOperatorBundleManagedObjectsPresentation('operator-bundle-install-choice')).toBe(
      false,
    );
  });
});
