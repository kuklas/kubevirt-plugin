import React, { FC, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

import DescriptionItem from '@kubevirt-utils/components/DescriptionItem/DescriptionItem';
import { VIRTUALIZATION_PATHS } from '@kubevirt-utils/constants/constants';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { isEmpty } from '@kubevirt-utils/utils/utils';
import { SubscriptionKind } from '@overview/utils/types';
import {
  Alert,
  AlertVariant,
  Button,
  DescriptionList,
  Divider,
  Label,
  Skeleton,
  Split,
  SplitItem,
} from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { SETTINGS_TABS } from '@settings/tabs';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';
import { useVirtCapabilityDemo } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/context/VirtCapabilityDemoContext';
import { isFeaturesConfigurationTabLayout } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/inventoryLayoutVariants';

import { useCapabilityInstallCounts } from '../VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/useCapabilityInstallCounts';

import SourceMissingStatus from './components/SourceMissingStatus';
import SubscriptionStatus from './components/SubscriptionStatus';

import './general-information.scss';

type GeneralInformationProps = {
  catalogSourceMissing: boolean;
  kubevirtSubscription: SubscriptionKind;
  loaded: boolean;
  loadErrors: Error[];
  operatorLink: string;
  updateChannel: string;
  version: string;
};

const GeneralInformation: FC<GeneralInformationProps> = ({
  catalogSourceMissing,
  kubevirtSubscription,
  loaded,
  loadErrors,
  operatorLink,
  updateChannel,
  version,
}) => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const { operatorResourcesLoaded } = useVirtualizationFeaturesContext();
  const useFeaturesConfigurationTabLayout = isFeaturesConfigurationTabLayout(layoutVariantId);

  const capabilityInstallCounts = useCapabilityInstallCounts();

  const onJumpToCapabilities = useCallback(() => {
    if (useFeaturesConfigurationTabLayout) {
      const settingsPath = VIRTUALIZATION_PATHS.SETTINGS;
      const basePath = location.pathname.replace(
        new RegExp(`/${settingsPath}.*$`),
        `/${settingsPath}`,
      );
      navigate(
        `${basePath}/${SETTINGS_TABS.FEATURES_CONFIGURATION}#virt-platform-capability-table`,
      );
      return;
    }

    document
      .getElementById('virt-platform-capability-table')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.pathname, navigate, useFeaturesConfigurationTabLayout]);

  const getUpdateStatusContent = () => {
    if (!loaded) return <Skeleton />;
    if (catalogSourceMissing) return <SourceMissingStatus />;
    return <SubscriptionStatus operatorLink={operatorLink} subscription={kubevirtSubscription} />;
  };

  return (
    <Split className="general-tab" hasGutter>
      <SplitItem>
        <DescriptionList>
          <DescriptionItem
            data-test-id="general-information-installed-version"
            descriptionData={loaded ? version : <Skeleton />}
            descriptionHeader={t('Installed version')}
          />
        </DescriptionList>
      </SplitItem>
      <Divider orientation={{ default: 'vertical' }} />
      <SplitItem>
        <DescriptionList>
          <DescriptionItem
            data-test-id="general-information-update-status"
            descriptionData={getUpdateStatusContent()}
            descriptionHeader={t('Update status')}
          />
        </DescriptionList>
      </SplitItem>
      <Divider orientation={{ default: 'vertical' }} />
      <SplitItem>
        <DescriptionList>
          <DescriptionItem
            descriptionData={
              loaded ? (
                <SettingsLink showExternalIcon to={operatorLink}>
                  {updateChannel}
                </SettingsLink>
              ) : (
                <Skeleton />
              )
            }
            bodyContent={t('The channel to track and receive the updates from.')}
            descriptionHeader={t('Channel')}
            isPopover
          />
        </DescriptionList>
      </SplitItem>
      <Divider orientation={{ default: 'vertical' }} />
      <SplitItem>
        <DescriptionList>
          <DescriptionItem
            bodyContent={t(
              'Recommended features are based on the Assisted Installer virtualization bundle.',
            )}
            descriptionData={
              operatorResourcesLoaded ? (
                <Button isInline onClick={onJumpToCapabilities} variant="link">
                  <Label
                    color={
                      capabilityInstallCounts.healthy === capabilityInstallCounts.total
                        ? 'green'
                        : 'orange'
                    }
                    isCompact
                  >
                    {t('{{active}}/{{total}} installed', {
                      active: capabilityInstallCounts.healthy,
                      total: capabilityInstallCounts.total,
                    })}
                  </Label>
                </Button>
              ) : (
                <Skeleton />
              )
            }
            descriptionHeader={t('Recommended features')}
            isPopover
          />
        </DescriptionList>
      </SplitItem>
      {!isEmpty(loadErrors) && loaded && (
        <Alert
          className="live-migration-tab--error"
          isInline
          title={t('Error')}
          variant={AlertVariant.danger}
        >
          {loadErrors.toString()}
        </Alert>
      )}
    </Split>
  );
};

export default GeneralInformation;
