import React, { FC } from 'react';

import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import SectionWithSwitch from '@kubevirt-utils/components/SectionWithSwitch/SectionWithSwitch';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { OLSPromptType } from '@lightspeed/utils/prompts';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';
import ExpandSection from '@settings/ExpandSection/ExpandSection';
import { CLUSTER_TAB_IDS } from '@settings/search/constants';

import useAdvancedCDROMFeatureFlag from './hooks/useAdvancedCDROMFeatureFlag';
import AdvancedCDROMPopoverContent from './AdvancedCDROMPopoverContent';

type AdvancedCDROMFeaturesProps = {
  flatLayout?: boolean;
  newBadge?: boolean;
};

const AdvancedCDROMFeatures: FC<AdvancedCDROMFeaturesProps> = ({
  flatLayout = false,
  newBadge,
}) => {
  const { t } = useKubevirtTranslation();
  const cluster = useSettingsCluster();
  const { canEdit, featureEnabled, loading, toggleFeature } = useAdvancedCDROMFeatureFlag(cluster);

  const switchRow = (
    <SectionWithSwitch
      title={
        flatLayout ? (
          <SearchItem id={CLUSTER_TAB_IDS.advancedCDROMFeatures}>
            {t('Enable advanced CD-ROM features')}
          </SearchItem>
        ) : (
          t('Enable advanced CD-ROM features')
        )
      }
      dataTestID="advanced-cdrom-features"
      helpTextIconContent={<AdvancedCDROMPopoverContent />}
      id={flatLayout ? CLUSTER_TAB_IDS.advancedCDROMFeatures : undefined}
      isDisabled={!canEdit}
      isLoading={loading}
      newBadge={newBadge}
      olsPromptType={OLSPromptType.ADVANCED_CDROM_FEATURES}
      switchIsOn={featureEnabled}
      turnOnSwitch={toggleFeature}
    />
  );

  if (flatLayout) {
    return switchRow;
  }

  return (
    <ExpandSection
      searchItemId={CLUSTER_TAB_IDS.advancedCDROMFeatures}
      toggleText={t('Advanced CD-ROM features')}
    >
      {switchRow}
    </ExpandSection>
  );
};

export default AdvancedCDROMFeatures;
