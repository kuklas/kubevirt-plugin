import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Flex, FlexItem } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { getRecommendedBundleDescription } from '../utils/getInventoryCapabilityTerminology';
import { getRecommendedBundleInstallSummaryLabel } from '../utils/getRecommendedBundleInstallButtonLabel';
import { CapabilityInventoryItem } from '../utils/types';

import CapabilityBundleInstallActionButton from './CapabilityBundleInstallActionButton';

type CapabilityRecommendedBundleToolbarProps = {
  capabilities: CapabilityInventoryItem[];
  installButtonLabel: string;
  isInstallDisabled: boolean;
  onInstall: () => void;
};

const CapabilityRecommendedBundleToolbar: FC<CapabilityRecommendedBundleToolbarProps> = ({
  capabilities,
  installButtonLabel,
  isInstallDisabled,
  onInstall,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const installSummaryLabel = getRecommendedBundleInstallSummaryLabel(t, capabilities);

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-bundle-install-choice__recommended-toolbar"
      gap={{ default: 'gapMd' }}
      wrap="wrap"
    >
      <FlexItem className="virt-platform-bundle-install-choice__recommended-toolbar-summary-item">
        <Content
          className="virt-platform-bundle-install-choice__recommended-toolbar-summary"
          component={ContentVariants.small}
        >
          {installSummaryLabel}
        </Content>
      </FlexItem>
      <FlexItem
        className="virt-platform-bundle-install-choice__recommended-toolbar-description-item"
        flex={{ default: 'flex_1' }}
      >
        <Content
          className="virt-platform-bundle-install-choice__recommended-toolbar-description"
          component={ContentVariants.p}
        >
          {getRecommendedBundleDescription(layoutVariantId, t)}
        </Content>
      </FlexItem>
      <FlexItem className="virt-platform-bundle-install-choice__recommended-toolbar-action-item">
        <CapabilityBundleInstallActionButton
          data-test="virt-platform-recommended-bundle-install"
          isDisabled={isInstallDisabled}
          label={installButtonLabel}
          onClick={onInstall}
        />
      </FlexItem>
    </Flex>
  );
};

export default CapabilityRecommendedBundleToolbar;
