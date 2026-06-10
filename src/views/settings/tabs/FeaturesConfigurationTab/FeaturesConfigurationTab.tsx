import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Tab, Tabs, TabTitleText } from '@patternfly/react-core';
import { VirtualizationFeaturesContextProvider } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import FeaturesConfigurationFeatureEnablementContent from './components/FeaturesConfigurationFeatureEnablementContent';
import FeaturesConfigurationRecommendedContent from './components/FeaturesConfigurationRecommendedContent';
import { useFeaturesConfigurationSubtabs } from './hooks/useFeaturesConfigurationSubtabs';

import './features-configuration-tab.scss';

const FeaturesConfigurationTab: FC = () => {
  const { t } = useKubevirtTranslation();
  const { activeSubtab, featureEnablementSubtabKey, recommendedSubtabKey, setSubtab } =
    useFeaturesConfigurationSubtabs();

  return (
    <div className="features-configuration-tab" data-test="features-configuration">
      <Tabs activeKey={activeSubtab} className="features-configuration-tab__subtabs" role="region">
        <Tab
          eventKey={recommendedSubtabKey}
          onClick={() => setSubtab(recommendedSubtabKey)}
          title={<TabTitleText>{t('Recommended capabilities')}</TabTitleText>}
        />
        <Tab
          data-test="features-configuration-feature-enablement-subtab"
          eventKey={featureEnablementSubtabKey}
          onClick={() => setSubtab(featureEnablementSubtabKey)}
          title={<TabTitleText>{t('Capability enablement')}</TabTitleText>}
        />
      </Tabs>
      <div className="features-configuration-tab__content">
        {activeSubtab === recommendedSubtabKey && (
          <VirtualizationFeaturesContextProvider>
            <FeaturesConfigurationRecommendedContent />
          </VirtualizationFeaturesContextProvider>
        )}
        {activeSubtab === featureEnablementSubtabKey && (
          <FeaturesConfigurationFeatureEnablementContent />
        )}
      </div>
    </div>
  );
};

export default FeaturesConfigurationTab;
