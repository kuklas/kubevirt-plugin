import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Flex, FlexItem, Label, Title } from '@patternfly/react-core';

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
  const installSummaryLabel = getRecommendedBundleInstallSummaryLabel(t, capabilities);

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-bundle-install-choice__recommended-toolbar"
      gap={{ default: 'gapMd' }}
      wrap={{ default: 'wrap', lg: 'nowrap' }}
    >
      <FlexItem className="virt-platform-bundle-install-choice__recommended-toolbar-title-item">
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
          <Title
            className="virt-platform-bundle-install-choice__recommended-toolbar-title"
            headingLevel="h3"
            size="md"
          >
            {t('Virtualization bundle')}
          </Title>
          <Label
            className="virt-platform-bundle-install-choice__recommended-toolbar-label"
            color="blue"
            isCompact
          >
            {t('Recommended')}
          </Label>
        </Flex>
      </FlexItem>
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
          {t(
            'Installs the Virtualization bundle with features to support VM workloads, high availability, networking, and migration.',
          )}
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
