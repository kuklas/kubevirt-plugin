import React, { FC } from 'react';

import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Title } from '@patternfly/react-core';
import { PREVIEW_FEATURES_TAB_IDS } from '@settings/search/constants';

import PreviewFeaturesList from './components/PreviewFeaturesList';
import PreviewFeaturesPopover from './PreviewFeaturesPopover';

import './PreviewFeatures.scss';

type PreviewFeaturesTabProps = {
  embedded?: boolean;
};

const PreviewFeaturesTab: FC<PreviewFeaturesTabProps> = ({ embedded = false }) => {
  const { t } = useKubevirtTranslation();

  return (
    <div className="preview-features-tab">
      {embedded ? (
        <span className="pf-v6-u-screen-reader">
          <SearchItem id={PREVIEW_FEATURES_TAB_IDS.previewFeatures}>
            {t('Preview features')}
          </SearchItem>
        </span>
      ) : (
        <div className="preview-features-tab__header">
          <Title headingLevel="h5">
            <SearchItem id={PREVIEW_FEATURES_TAB_IDS.previewFeatures}>
              {t('Preview features')}
            </SearchItem>
          </Title>
          <PreviewFeaturesPopover />
        </div>
      )}
      <PreviewFeaturesList showHelpIcon={embedded} />
    </div>
  );
};

export default PreviewFeaturesTab;
