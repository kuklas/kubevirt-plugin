import React, { FC } from 'react';

import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import useHyperConvergeConfiguration from '@kubevirt-utils/hooks/useHyperConvergeConfiguration';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useKubevirtCSVDetails } from '@overview/utils/hooks/useKubevirtCSVDetails';
import { isNewBadgeNeeded } from '@overview/utils/utils';
import { Content, ContentVariants, Divider, Flex, FlexItem, Title } from '@patternfly/react-core';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';
import { PREVIEW_FEATURES_TAB_IDS } from '@settings/search/constants';
import AdvancedCDROMFeatures from '@settings/tabs/ClusterTab/components/GeneralSettings/AdvancedCDROMFeatures/AdvancedCDROMFeatures';
import PersistentReservationSection from '@settings/tabs/ClusterTab/components/PersistentReservationSection/PersistentReservationSection';
import PreviewFeaturesList from '@settings/tabs/PreviewFeaturesTab/components/PreviewFeaturesList';
import PreviewFeaturesPopover from '@settings/tabs/PreviewFeaturesTab/PreviewFeaturesPopover';

import '@settings/tabs/PreviewFeaturesTab/PreviewFeatures.scss';

const FeaturesConfigurationFeatureEnablementContent: FC = () => {
  const { t } = useKubevirtTranslation();
  const cluster = useSettingsCluster();
  const hyperConvergeConfiguration = useHyperConvergeConfiguration(cluster);
  const { installedCSV } = useKubevirtCSVDetails(cluster);
  const newBadge = isNewBadgeNeeded(installedCSV);

  return (
    <div className="features-configuration-tab__capability-enablement">
      <section className="features-configuration-tab__enablement-section">
        <Title className="features-configuration-tab__section-title" headingLevel="h6">
          {t('Cluster capabilities')}
        </Title>
        <div className="features-configuration-tab__toggle-list">
          <AdvancedCDROMFeatures flatLayout newBadge={newBadge} />
          <PersistentReservationSection
            flatLayout
            hyperConvergeConfiguration={hyperConvergeConfiguration}
          />
        </div>
      </section>

      <Divider className="features-configuration-tab__section-divider" />

      <section className="features-configuration-tab__enablement-section">
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="features-configuration-tab__section-header"
          gap={{ default: 'gapSm' }}
        >
          <FlexItem>
            <Title className="features-configuration-tab__section-title" headingLevel="h6">
              <SearchItem id={PREVIEW_FEATURES_TAB_IDS.previewFeatures}>
                {t('Preview features')}
              </SearchItem>
            </Title>
          </FlexItem>
          <FlexItem>
            <PreviewFeaturesPopover />
          </FlexItem>
        </Flex>
        <Content
          className="features-configuration-tab__preview-note"
          component={ContentVariants.small}
        >
          {t(
            'Preview features are for testing purposes and should not be used in production environments.',
          )}{' '}
          {t('Preview features apply to the entire cluster.')}
        </Content>
        <PreviewFeaturesList showHelpIcon={false} showIntro={false} />
      </section>
    </div>
  );
};

export default FeaturesConfigurationFeatureEnablementContent;
