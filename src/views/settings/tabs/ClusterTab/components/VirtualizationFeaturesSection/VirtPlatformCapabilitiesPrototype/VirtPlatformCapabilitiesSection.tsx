import React, { FC } from 'react';

import ExpandSectionWithCustomToggle from '@kubevirt-utils/components/ExpandSectionWithCustomToggle/ExpandSectionWithCustomToggle';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Title, Tooltip } from '@patternfly/react-core';
import { WarningTriangleIcon } from '@patternfly/react-icons';
import useIsExpandedAndHighlighted from '@settings/ExpandSection/hooks/useIsExpandedAndHighlighted';
import { CLUSTER_TAB_IDS, FEATURES_CONFIGURATION_TAB_IDS } from '@settings/search/constants';

import BundleOperatorsInstallButton from './components/BundleOperatorsInstallButton';
import CapabilityFeaturesInstallSummaryText from './components/CapabilityFeaturesInstallSummaryText';
import CapabilityInventory from './components/CapabilityInventory';
import { useVirtCapabilityDemo } from './context/VirtCapabilityDemoContext';
import { VirtPlatformCapabilitiesAutopilotProvider } from './context/VirtPlatformCapabilitiesAutopilotContext';
import {
  usesCapabilityCatalogInventory,
  usesManagedConfigurationInventory,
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
  const { isExpanded, setIsExpanded } = useIsExpandedAndHighlighted(
    recommendedFeaturesSearchItemId,
  );
  const { counts, hasCapabilityErrors, items, loaded } = useCapabilityInventory();
  const usesEnforcementPresentation =
    usesManagedConfigurationInventory(layoutVariantId) ||
    usesCapabilityCatalogInventory(layoutVariantId);
  const collapsedInstallButtonLabel = usesEnforcementPresentation
    ? t('Install all missing')
    : t('Install recommended');

  const sectionErrorTooltip = t(
    'One or more operators failed or autopilot could not apply configured objects. Expand the section for details.',
  );

  if (variant === 'standalone') {
    return (
      <div
        className="virt-platform-capabilities-section virt-platform-capabilities-section--standalone"
        id="virt-platform-capabilities-section"
      >
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capabilities-section__standalone-header"
          gap={{ default: 'gapMd' }}
        >
          <FlexItem>
            <Title headingLevel="h5">
              <SearchItem id={recommendedFeaturesSearchItemId}>
                {t('Recommended virtualization features')}
              </SearchItem>
            </Title>
          </FlexItem>
          {loaded && counts.total > 0 && (
            <FlexItem>
              <CapabilityFeaturesInstallSummaryText
                installed={counts.healthy}
                total={counts.total}
              />
            </FlexItem>
          )}
          {loaded && hasCapabilityErrors && !usesEnforcementPresentation && (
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
          <FlexItem>{t('Recommended virtualization features')}</FlexItem>
          {!isExpanded && loaded && counts.total > 0 && (
            <FlexItem>
              <CapabilityFeaturesInstallSummaryText
                installed={counts.healthy}
                total={counts.total}
              />
            </FlexItem>
          )}
          {loaded && hasCapabilityErrors && !usesEnforcementPresentation && (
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
