import React, { FC } from 'react';

import ExpandSectionWithCustomToggle from '@kubevirt-utils/components/ExpandSectionWithCustomToggle/ExpandSectionWithCustomToggle';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import { WarningTriangleIcon } from '@patternfly/react-icons';
import useIsExpandedAndHighlighted from '@settings/ExpandSection/hooks/useIsExpandedAndHighlighted';
import { CLUSTER_TAB_IDS, FEATURES_CONFIGURATION_TAB_IDS } from '@settings/search/constants';

import BundleOperatorsInstallButton from './components/BundleOperatorsInstallButton';
import CapabilityFeaturesInstallSummaryText from './components/CapabilityFeaturesInstallSummaryText';
import CapabilityInventory from './components/CapabilityInventory';
import { useVirtCapabilityDemo } from './context/VirtCapabilityDemoContext';
import { VirtPlatformCapabilitiesAutopilotProvider } from './context/VirtPlatformCapabilitiesAutopilotContext';
import { getBundleInstallButtonLabel } from './utils/getBundleInstallButtonLabel';
import { getRecommendedInventoryTitle } from './utils/getRecommendedInventoryTitle';
import {
  usesCapabilityCatalogInventory,
  usesInstallAllMissingPresentation,
  usesManagedConfigurationInventory,
  usesOperatorBundleManagedObjectsPresentation,
  usesOperatorsOnlyInventory,
} from './utils/inventoryLayoutVariants';
import { useCapabilityInventory } from './utils/useCapabilityInventory';

import './virt-platform-capabilities.scss';

type VirtPlatformCapabilitiesSectionProps = {
  variant?: 'expandable' | 'standalone';
};

const VirtPlatformCapabilitiesSectionContent: FC<VirtPlatformCapabilitiesSectionProps> = ({
  variant = 'expandable',
}) => {
  const recommendedFeaturesSearchItemId =
    variant === 'standalone'
      ? FEATURES_CONFIGURATION_TAB_IDS.recommendedVirtualizationFeatures
      : CLUSTER_TAB_IDS.virtualizationFeatures;
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const recommendedInventoryTitle = getRecommendedInventoryTitle(layoutVariantId, t);
  const { isExpanded, setIsExpanded } = useIsExpandedAndHighlighted(
    recommendedFeaturesSearchItemId,
  );
  const { counts, hasCapabilityErrors, items, loaded } = useCapabilityInventory();
  const usesInstallAllMissingLabel = usesInstallAllMissingPresentation(layoutVariantId);
  const isOperatorsOnlyLayout = usesOperatorsOnlyInventory(layoutVariantId);
  const isOperatorBundleManagedLayout =
    usesOperatorBundleManagedObjectsPresentation(layoutVariantId);
  const hideCollapsedErrorIcon =
    usesManagedConfigurationInventory(layoutVariantId) ||
    usesCapabilityCatalogInventory(layoutVariantId);
  const collapsedInstallButtonLabel =
    getBundleInstallButtonLabel(t, counts.healthy, counts.total, usesInstallAllMissingLabel) ??
    t('Install recommended');

  const sectionErrorTooltip = (() => {
    if (isOperatorsOnlyLayout) {
      return t(
        'One or more operators failed or are still installing. Expand the section for details.',
      );
    }

    if (isOperatorBundleManagedLayout) {
      return t(
        'One or more operators failed or recommended settings could not be applied. Expand the section for details.',
      );
    }

    return t(
      'One or more operators failed or autopilot could not apply configured objects. Expand the section for details.',
    );
  })();

  if (variant === 'standalone') {
    return (
      <div
        className="virt-platform-capabilities-section virt-platform-capabilities-section--standalone"
        id="virt-platform-capabilities-section"
      >
        <span className="pf-v6-u-screen-reader">
          <SearchItem id={recommendedFeaturesSearchItemId}>{recommendedInventoryTitle}</SearchItem>
        </span>
        <CapabilityInventory />
      </div>
    );
  }

  return (
    <ExpandSectionWithCustomToggle
      customContent={
        !isExpanded && loaded ? (
          <BundleOperatorsInstallButton
            installButtonLabel={collapsedInstallButtonLabel}
            items={items}
          />
        ) : undefined
      }
      toggleContent={
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capabilities-section__toggle-content"
          gap={{ default: 'gapMd' }}
        >
          <FlexItem>{recommendedInventoryTitle}</FlexItem>
          {!isExpanded && loaded && counts.total > 0 && (
            <FlexItem>
              <CapabilityFeaturesInstallSummaryText
                installed={counts.healthy}
                total={counts.total}
              />
            </FlexItem>
          )}
          {loaded && hasCapabilityErrors && !hideCollapsedErrorIcon && (
            <FlexItem>
              <Tooltip content={sectionErrorTooltip}>
                <WarningTriangleIcon
                  aria-label={sectionErrorTooltip}
                  className="virt-platform-capabilities-section__error-icon"
                  color="var(--pf-t--global--icon--color--status--warning--default)"
                />
              </Tooltip>
            </FlexItem>
          )}
        </Flex>
      }
      className="virt-platform-capabilities-section"
      id="virt-platform-capabilities-section"
      isExpanded={isExpanded}
      isIndented
      onToggle={setIsExpanded}
      searchItemId={recommendedFeaturesSearchItemId}
      toggleClassname="ExpandSection"
    >
      <CapabilityInventory />
    </ExpandSectionWithCustomToggle>
  );
};

const VirtPlatformCapabilitiesSection: FC<VirtPlatformCapabilitiesSectionProps> = ({
  variant = 'expandable',
}) => (
  <VirtPlatformCapabilitiesAutopilotProvider>
    <VirtPlatformCapabilitiesSectionContent variant={variant} />
  </VirtPlatformCapabilitiesAutopilotProvider>
);

export default VirtPlatformCapabilitiesSection;
