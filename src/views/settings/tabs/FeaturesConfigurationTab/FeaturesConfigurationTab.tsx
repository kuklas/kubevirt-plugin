import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Tab, Tabs, TabTitleText } from '@patternfly/react-core';
import { VirtualizationFeaturesContextProvider } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';
import VirtPlatformCapabilitiesSection from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/VirtPlatformCapabilitiesSection';
import PreviewFeaturesTab from '@settings/tabs/PreviewFeaturesTab/PreviewFeaturesTab';

import { useFeaturesConfigurationSubtabs } from './hooks/useFeaturesConfigurationSubtabs';

import './features-configuration-tab.scss';

const FeaturesConfigurationTab: FC = () => {
  const { t } = useKubevirtTranslation();
  const { activeSubtab, previewSubtabKey, recommendedSubtabKey, setSubtab } =
    useFeaturesConfigurationSubtabs();

  return (
    <div className="features-configuration-tab" data-test="features-configuration">
      <Tabs activeKey={activeSubtab} className="features-configuration-tab__subtabs" role="region">
        <Tab
          eventKey={previewSubtabKey}
          onClick={() => setSubtab(previewSubtabKey)}
          title={<TabTitleText>{t('Preview features')}</TabTitleText>}
        />
        <Tab
          eventKey={recommendedSubtabKey}
          onClick={() => setSubtab(recommendedSubtabKey)}
          title={<TabTitleText>{t('Recommended virtualization features')}</TabTitleText>}
        />
      </Tabs>
      <div className="features-configuration-tab__content">
        {activeSubtab === previewSubtabKey && <PreviewFeaturesTab embedded />}
        {activeSubtab === recommendedSubtabKey && (
          <VirtualizationFeaturesContextProvider>
            <VirtPlatformCapabilitiesSection variant="standalone" />
          </VirtualizationFeaturesContextProvider>
        )}
      </div>
    </div>
  );
};

export default FeaturesConfigurationTab;
