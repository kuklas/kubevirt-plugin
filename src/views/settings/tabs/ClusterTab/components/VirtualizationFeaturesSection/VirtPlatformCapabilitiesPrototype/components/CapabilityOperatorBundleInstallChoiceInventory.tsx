import React, { FC, useEffect, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Divider, Stack, StackItem } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import { getBundleFeatureSummaries } from '../utils/getBundleFeatureSummaries';
import { getInstallVirtualizationTitle } from '../utils/getInventoryCapabilityTerminology';
import { usesOperatorBundleInstallChoiceManagedInventory } from '../utils/inventoryLayoutVariants';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import CapabilityAdvancedBundlePickerTable from './CapabilityAdvancedBundlePickerTable';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityBundleInstallModeSelector, {
  BundleInstallMode,
} from './CapabilityBundleInstallModeSelector';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import { OperatorRecommendedSettingsViewTarget } from './CapabilityOperatorRecommendedSettingsModal';
import CapabilityOperatorsOnlyCatalogContentIntro from './CapabilityOperatorsOnlyCatalogContentIntro';
import CapabilityRecommendedBundleSummaryCard from './CapabilityRecommendedBundleSummaryCard';

type CapabilityOperatorBundleInstallChoiceInventoryProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onRequestViewOperatorRecommendedSettings?: (
    target: OperatorRecommendedSettingsViewTarget,
  ) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityOperatorBundleInstallChoiceInventory: FC<
  CapabilityOperatorBundleInstallChoiceInventoryProps
> = ({
  canManageAutopilot,
  items,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onRequestViewOperatorRecommendedSettings,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();
  const { activeScenario, layoutVariantId, scenarioId } = useVirtCapabilityDemo();
  const includesManagedObjects = usesOperatorBundleInstallChoiceManagedInventory(layoutVariantId);
  const [installMode, setInstallMode] = useState<BundleInstallMode>(
    activeScenario.defaultBundleInstallMode ?? 'recommended',
  );
  const [advancedSelection, setAdvancedSelection] = useState<AdvancedBundleSelection>({});

  useEffect(() => {
    setInstallMode(activeScenario.defaultBundleInstallMode ?? 'recommended');
    setAdvancedSelection({});
  }, [activeScenario.defaultBundleInstallMode, scenarioId]);

  const featureSummaries = useMemo(() => getBundleFeatureSummaries(items, t), [items, t]);

  return (
    <div className="virt-platform-bundle-install-choice">
      <CapabilityOperatorsOnlyCatalogContentIntro
        title={getInstallVirtualizationTitle(layoutVariantId, t)}
      />
      <Stack className="virt-platform-bundle-install-choice__sections" hasGutter>
        <StackItem>
          <CapabilityBundleInstallModeSelector
            installMode={installMode}
            onInstallModeChange={setInstallMode}
          />
        </StackItem>
        <StackItem>
          <Divider className="virt-platform-bundle-install-choice__section-divider" />
        </StackItem>
        <StackItem>
          {installMode === 'recommended' ? (
            <CapabilityRecommendedBundleSummaryCard
              featureSummaries={featureSummaries}
              items={items}
            />
          ) : (
            <CapabilityAdvancedBundlePickerTable
              onRequestViewConfiguration={
                includesManagedObjects ? onRequestViewConfiguration : undefined
              }
              onRequestViewOperatorRecommendedSettings={
                includesManagedObjects ? onRequestViewOperatorRecommendedSettings : undefined
              }
              canManageAutopilot={canManageAutopilot}
              copyVariant={includesManagedObjects ? 'enforcement' : 'operators-only'}
              items={items}
              onRequestAssetOptOut={onRequestAssetOptOut}
              onRequestManualControl={includesManagedObjects ? onRequestManualControl : undefined}
              onRequestOperatorOptOut={onRequestOperatorOptOut}
              onRequestOperatorUninstall={onRequestOperatorUninstall}
              onRequestUninstallAll={onRequestUninstallAll}
              onResumeEnforcement={includesManagedObjects ? onResumeEnforcement : undefined}
              onSelectionChange={setAdvancedSelection}
              selection={advancedSelection}
            />
          )}
        </StackItem>
      </Stack>
    </div>
  );
};

export default CapabilityOperatorBundleInstallChoiceInventory;
