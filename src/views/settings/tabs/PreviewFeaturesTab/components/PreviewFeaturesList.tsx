import React, { FC } from 'react';

import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import SectionWithSwitch from '@kubevirt-utils/components/SectionWithSwitch/SectionWithSwitch';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { OLSPromptType } from '@lightspeed/utils/prompts';
import { Content, ContentVariants } from '@patternfly/react-core';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';

import usePreviewFeaturesData from '../hooks/usePreviewFeaturesData';
import PreviewFeaturesPopover from '../PreviewFeaturesPopover';

type PreviewFeaturesListProps = {
  showHelpIcon?: boolean;
  showIntro?: boolean;
};

const PreviewFeaturesList: FC<PreviewFeaturesListProps> = ({
  showHelpIcon = true,
  showIntro = true,
}) => {
  const { t } = useKubevirtTranslation();
  const cluster = useSettingsCluster();
  const { features } = usePreviewFeaturesData(cluster);

  return (
    <div className="preview-features-tab__preview-section">
      {showHelpIcon && (
        <div className="preview-features-tab__embedded-intro">
          <PreviewFeaturesPopover />
        </div>
      )}
      {showIntro && (
        <Content component={ContentVariants.p}>
          <div>
            {t(
              'Preview features are for testing purposes and should not be used in production environments.',
            )}
          </div>
          <div>{t('Preview features apply to the entire cluster.')}</div>
        </Content>
      )}
      <div className="preview-features-tab__features">
        {features.map((feature) => (
          <SectionWithSwitch
            dataTestID={feature.id}
            externalLink={feature.externalLink}
            helpTextIconContent={feature?.helpPopoverContent}
            id={feature.searchItemId}
            isDisabled={!feature.canEdit}
            isLoading={feature.loading}
            key={feature.id}
            olsPromptType={OLSPromptType.PREVIEW_FEATURES}
            switchIsOn={feature.featureEnabled}
            title={<SearchItem id={feature.searchItemId}>{feature.label}</SearchItem>}
            turnOnSwitch={feature.toggleFeature}
          />
        ))}
      </div>
    </div>
  );
};

export default PreviewFeaturesList;
