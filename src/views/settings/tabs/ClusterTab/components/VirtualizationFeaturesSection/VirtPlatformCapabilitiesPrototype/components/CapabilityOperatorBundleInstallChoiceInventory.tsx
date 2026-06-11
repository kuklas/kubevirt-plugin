import React, { FC, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Divider, Stack, StackItem } from '@patternfly/react-core';

import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import { getBundleFeatureSummaries } from '../utils/getBundleFeatureSummaries';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import CapabilityAdvancedBundlePickerTable from './CapabilityAdvancedBundlePickerTable';
import CapabilityBundleInstallModeSelector, {
  BundleInstallMode,
} from './CapabilityBundleInstallModeSelector';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorsOnlyCatalogContentIntro from './CapabilityOperatorsOnlyCatalogContentIntro';
import CapabilityRecommendedBundleSummaryCard from './CapabilityRecommendedBundleSummaryCard';

type CapabilityOperatorBundleInstallChoiceInventoryProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
};

const CapabilityOperatorBundleInstallChoiceInventory: FC<
  CapabilityOperatorBundleInstallChoiceInventoryProps
> = ({ canManageAutopilot, items, onRequestOperatorOptOut, onRequestOperatorUninstall }) => {
  const { t } = useKubevirtTranslation();
  const [installMode, setInstallMode] = useState<BundleInstallMode>('recommended');
  const [advancedSelection, setAdvancedSelection] = useState<AdvancedBundleSelection>({});

  const featureSummaries = useMemo(() => getBundleFeatureSummaries(items, t), [items, t]);

  return (
    <div className="virt-platform-bundle-install-choice">
      <CapabilityOperatorsOnlyCatalogContentIntro
        description={t(
          'Choose how you want to install virtualization features on your cluster. Use the recommended bundle for a quick install, or switch to advanced to pick individual features and operators.',
        )}
        title={t('Install virtualization features')}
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
              canManageAutopilot={canManageAutopilot}
              items={items}
              onRequestAssetOptOut={() => undefined}
              onRequestOperatorOptOut={onRequestOperatorOptOut}
              onRequestOperatorUninstall={onRequestOperatorUninstall}
              onRequestUninstallAll={() => undefined}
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
