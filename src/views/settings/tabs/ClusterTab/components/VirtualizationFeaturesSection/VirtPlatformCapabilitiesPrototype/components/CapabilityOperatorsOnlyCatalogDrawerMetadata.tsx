import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
} from '@patternfly/react-core';
import { VirtFeatureOperatorItem } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import { InstallStatusLabelDisplay } from '../utils/getInstallStatusLabelDisplay';
import { OperatorLifecycleDisplay } from '../utils/getOperatorLifecycleDisplay';

import CapabilityInstallStatusText from './CapabilityInstallStatusText';
import CapabilityOperatorLifecycleStatusLabel from './CapabilityOperatorLifecycleStatusLabel';

type CapabilityOperatorsOnlyCatalogDrawerMetadataProps = {
  entry: CapabilityOperatorCatalogEntry;
  installLabelDisplay: InstallStatusLabelDisplay;
  lifecycleDisplay: OperatorLifecycleDisplay;
  operatorItem?: VirtFeatureOperatorItem;
  updatePlanLabel: string;
};

const CapabilityOperatorsOnlyCatalogDrawerMetadata: FC<
  CapabilityOperatorsOnlyCatalogDrawerMetadataProps
> = ({ entry, installLabelDisplay, lifecycleDisplay, operatorItem, updatePlanLabel }) => {
  const { t } = useKubevirtTranslation();
  const { capability } = entry;
  const providerName =
    operatorItem?.provider ?? operatorItem?.obj?.status?.provider?.name ?? t('Red Hat');
  const source = operatorItem?.source;

  return (
    <DescriptionList className="virt-platform-operator-catalog-drawer__metadata">
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Version')}</DescriptionListTerm>
        <DescriptionListDescription>{lifecycleDisplay.version || '—'}</DescriptionListDescription>
      </DescriptionListGroup>
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Update plan')}</DescriptionListTerm>
        <DescriptionListDescription>{updatePlanLabel}</DescriptionListDescription>
      </DescriptionListGroup>
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Installed')}</DescriptionListTerm>
        <DescriptionListDescription>
          <CapabilityInstallStatusText display={installLabelDisplay} />
        </DescriptionListDescription>
      </DescriptionListGroup>
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Operator status')}</DescriptionListTerm>
        <DescriptionListDescription>
          <CapabilityOperatorLifecycleStatusLabel
            lifecycleStatus={lifecycleDisplay.lifecycleStatus}
          />
        </DescriptionListDescription>
      </DescriptionListGroup>
      {source ? (
        <DescriptionListGroup>
          <DescriptionListTerm>{t('Source')}</DescriptionListTerm>
          <DescriptionListDescription>{source}</DescriptionListDescription>
        </DescriptionListGroup>
      ) : null}
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Provider')}</DescriptionListTerm>
        <DescriptionListDescription>{providerName}</DescriptionListDescription>
      </DescriptionListGroup>
      <DescriptionListGroup>
        <DescriptionListTerm>{t('Feature')}</DescriptionListTerm>
        <DescriptionListDescription>{capability.title}</DescriptionListDescription>
      </DescriptionListGroup>
    </DescriptionList>
  );
};

export default CapabilityOperatorsOnlyCatalogDrawerMetadata;
