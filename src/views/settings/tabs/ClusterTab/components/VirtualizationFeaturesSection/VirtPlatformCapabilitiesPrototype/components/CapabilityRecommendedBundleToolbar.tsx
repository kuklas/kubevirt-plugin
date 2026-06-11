import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Flex, FlexItem, Title } from '@patternfly/react-core';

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
      gap={{ default: 'gapSm' }}
      wrap="wrap"
    >
      <FlexItem className="virt-platform-bundle-install-choice__recommended-toolbar-heading">
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} wrap="wrap">
          <Title
            className="virt-platform-bundle-install-choice__recommended-toolbar-title"
            headingLevel="h3"
            size="md"
          >
            {t('Recommended bundle')}
          </Title>
          <Content
            className="virt-platform-bundle-install-choice__recommended-toolbar-summary"
            component={ContentVariants.small}
          >
            {installSummaryLabel}
          </Content>
        </Flex>
      </FlexItem>
      <FlexItem>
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
