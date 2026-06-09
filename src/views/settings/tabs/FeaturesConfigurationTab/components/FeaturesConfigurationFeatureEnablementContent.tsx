import React, { FC } from 'react';

import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import useHyperConvergeConfiguration from '@kubevirt-utils/hooks/useHyperConvergeConfiguration';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useKubevirtCSVDetails } from '@overview/utils/hooks/useKubevirtCSVDetails';
import { isNewBadgeNeeded } from '@overview/utils/utils';
import { Divider, Stack, StackItem, Title } from '@patternfly/react-core';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';
import {
  FEATURES_CONFIGURATION_TAB_IDS,
  PREVIEW_FEATURES_TAB_IDS,
} from '@settings/search/constants';
import AdvancedCDROMFeatures from '@settings/tabs/ClusterTab/components/GeneralSettings/AdvancedCDROMFeatures/AdvancedCDROMFeatures';
import PersistentReservationSection from '@settings/tabs/ClusterTab/components/PersistentReservationSection/PersistentReservationSection';
import PreviewFeaturesList from '@settings/tabs/PreviewFeaturesTab/components/PreviewFeaturesList';

import '@settings/tabs/PreviewFeaturesTab/PreviewFeatures.scss';

const FeaturesConfigurationFeatureEnablementContent: FC = () => {
  const { t } = useKubevirtTranslation();
  const cluster = useSettingsCluster();
  const hyperConvergeConfiguration = useHyperConvergeConfiguration(cluster);
  const { installedCSV } = useKubevirtCSVDetails(cluster);
  const newBadge = isNewBadgeNeeded(installedCSV);

  return (
    <Stack className="features-configuration-tab__feature-enablement" hasGutter>
      <StackItem>
        <Title headingLevel="h5">
          <SearchItem id={FEATURES_CONFIGURATION_TAB_IDS.featureEnablement}>
            {t('Feature enablement')}
          </SearchItem>
        </Title>
      </StackItem>
      <StackItem>
        <Title className="features-configuration-tab__section-title" headingLevel="h6">
          {t('Cluster features')}
        </Title>
      </StackItem>
      <StackItem>
        <AdvancedCDROMFeatures newBadge={newBadge} />
      </StackItem>
      <StackItem>
        <PersistentReservationSection hyperConvergeConfiguration={hyperConvergeConfiguration} />
      </StackItem>
      <StackItem>
        <Divider className="features-configuration-tab__section-divider" />
      </StackItem>
      <StackItem>
        <Title className="features-configuration-tab__section-title" headingLevel="h6">
          <SearchItem id={PREVIEW_FEATURES_TAB_IDS.previewFeatures}>
            {t('Preview features')}
          </SearchItem>
        </Title>
      </StackItem>
      <StackItem>
        <PreviewFeaturesList />
      </StackItem>
    </Stack>
  );
};

export default FeaturesConfigurationFeatureEnablementContent;
