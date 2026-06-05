import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
} from '@patternfly/react-core';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { getAutopilotAssetReasonText } from '../utils/getAutopilotAssetReasonText';

type AutopilotAssetConfigMetadataProps = {
  asset: ResolvedAutopilotAsset;
};

const AutopilotAssetConfigMetadata: FC<AutopilotAssetConfigMetadataProps> = ({ asset }) => {
  const { t } = useKubevirtTranslation();
  const reasonText = getAutopilotAssetReasonText(asset, t);

  return (
    <DescriptionList
      className="virt-platform-autopilot-asset-config__metadata"
      isCompact
      isHorizontal
    >
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Component')}</DescriptionListTerm>
        <DescriptionListDescription>{asset.component}</DescriptionListDescription>
      </DescriptionListGroup>
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Path')}</DescriptionListTerm>
        <DescriptionListDescription className="virt-platform-autopilot-asset-config__path">
          {asset.path}
        </DescriptionListDescription>
      </DescriptionListGroup>
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Reason')}</DescriptionListTerm>
        <DescriptionListDescription>{reasonText}</DescriptionListDescription>
      </DescriptionListGroup>
    </DescriptionList>
  );
};

export default AutopilotAssetConfigMetadata;
