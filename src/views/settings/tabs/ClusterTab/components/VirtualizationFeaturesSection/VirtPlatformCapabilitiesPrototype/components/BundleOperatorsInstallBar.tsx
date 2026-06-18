import React, { FC, useMemo } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Divider, Flex, FlexItem, SearchInput } from '@patternfly/react-core';
import { PopoverPosition } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { getCapabilityInstallSummaryHint } from '../utils/getCapabilitySummaryText';
import { getSearchFeaturesOperatorsLabel } from '../utils/getInventoryCapabilityTerminology';
import { getOperatorCatalogLabel } from '../utils/getOperatorCatalogLabel';
import { CapabilityInventoryItem } from '../utils/types';

import BundleOperatorsInstallButton from './BundleOperatorsInstallButton';
import GlobalAutopilotControl from './GlobalAutopilotControl';
import RecommendedInstallationHelpContent from './RecommendedInstallationHelpContent';

type BundleOperatorsInstallBarProps = {
  canManageAutopilot: boolean;
  featureSearch: string;
  installButtonLabel?: string;
  items: CapabilityInventoryItem[];
  manualAutopilotOperatorCount: number;
  onFeatureSearchChange: (value: string) => void;
  onRequestGlobalOptOut: () => void;
  showFeatureSearch?: boolean;
  showGlobalAutopilotControl?: boolean;
};

const BundleOperatorsInstallBar: FC<BundleOperatorsInstallBarProps> = ({
  canManageAutopilot,
  featureSearch,
  installButtonLabel,
  items,
  manualAutopilotOperatorCount,
  onFeatureSearchChange,
  onRequestGlobalOptOut,
  showFeatureSearch = true,
  showGlobalAutopilotControl = true,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const searchLabel = getSearchFeaturesOperatorsLabel(layoutVariantId, t);

  const operatorsByCapability = useMemo(
    () =>
      items.map((item) => ({
        operators: filterBundleOperatorNames(item.operators).map((operatorName) =>
          getOperatorCatalogLabel(operatorName, t),
        ),
        title: item.title,
      })),
    [items, t],
  );

  const installSummaryHint = useMemo(() => getCapabilityInstallSummaryHint(items, t), [items, t]);

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-toolbar"
      gap={{ default: 'gapSm' }}
      wrap="wrap"
    >
      <FlexItem>{t('Recommended bundle')}</FlexItem>
      {installSummaryHint && (
        <FlexItem className="virt-platform-capability-toolbar__install-summary">
          {installSummaryHint}
        </FlexItem>
      )}
      <FlexItem>
        <HelpTextIcon
          bodyContent={
            <RecommendedInstallationHelpContent operatorsByCapability={operatorsByCapability} />
          }
          buttonAriaLabel={t('About recommended bundle')}
          className="virt-platform-recommended-installation-help-popover"
          hasAutoWidth
          headerContent={t('Requirements and dependencies')}
          helpIconClassName="virt-platform-recommended-installation-help"
          position={PopoverPosition.right}
        />
      </FlexItem>
      <FlexItem>
        <BundleOperatorsInstallButton installButtonLabel={installButtonLabel} items={items} />
      </FlexItem>
      {showFeatureSearch && (
        <>
          <FlexItem className="virt-platform-capability-toolbar__divider">
            <Divider orientation={{ default: 'vertical' }} />
          </FlexItem>
          <FlexItem className="virt-platform-capability-toolbar__feature-search">
            <SearchInput
              aria-label={searchLabel}
              onChange={(_event, value) => onFeatureSearchChange(value)}
              onClear={() => onFeatureSearchChange('')}
              placeholder={searchLabel}
              value={featureSearch}
            />
          </FlexItem>
        </>
      )}
      {showGlobalAutopilotControl && (
        <>
          <FlexItem className="virt-platform-capability-toolbar__divider">
            <Divider orientation={{ default: 'vertical' }} />
          </FlexItem>
          <FlexItem>
            <GlobalAutopilotControl
              canManageAutopilot={canManageAutopilot}
              manualAutopilotOperatorCount={manualAutopilotOperatorCount}
              onRequestGlobalOptOut={onRequestGlobalOptOut}
            />
          </FlexItem>
        </>
      )}
    </Flex>
  );
};

export default BundleOperatorsInstallBar;
