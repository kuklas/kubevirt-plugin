import React, { FC, useMemo, useRef } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import useKubeDescheduler from '@kubevirt-utils/resources/descheduler/hooks/useKubeDescheduler';
import {
  DeschedulerProfile,
  DeviationThreshold,
} from '@kubevirt-utils/resources/descheduler/types';
import { updateDeviationThreshold } from '@kubevirt-utils/resources/descheduler/utils';
import { isEmpty, kubevirtConsole } from '@kubevirt-utils/utils/utils';
import {
  Content,
  ContentVariants,
  Flex,
  FlexItem,
  Stack,
  StackItem,
  Tooltip,
} from '@patternfly/react-core';
import { SimpleSelect } from '@patternfly/react-templates';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';
import DeschedulerThresholdHelp from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtualizationFeaturesList/components/LoadBalanceSection/components/DeschedulerThresholdHelp';
import { useDeviationThresholdSelectOptions } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtualizationFeaturesList/components/LoadBalanceSection/hooks/useDeviationThresholdSelectOptions';

type CapabilityOperatorDeschedulerSettingsProps = {
  isOperatorInstalled: boolean;
};

const CapabilityOperatorDeschedulerSettings: FC<CapabilityOperatorDeschedulerSettingsProps> = ({
  isOperatorInstalled,
}) => {
  const { t } = useKubevirtTranslation();
  const cluster = useSettingsCluster();
  const { descheduler, deschedulerLoaded } = useKubeDescheduler({
    cluster,
    enabled: isOperatorInstalled,
  });

  const deviationThresholdSelectOptions = useDeviationThresholdSelectOptions(descheduler);

  const handleDeviationThresholdChange = (_event, selectedThreshold: DeviationThreshold) => {
    updateDeviationThreshold(descheduler, selectedThreshold, cluster).catch((err) =>
      kubevirtConsole.error(err),
    );
  };

  const hasDescheduler = deschedulerLoaded && !isEmpty(descheduler);
  const hasKubeVirtProfile = [
    DeschedulerProfile.KubeVirtRelieveAndMigrate,
    DeschedulerProfile.DevKubeVirtRelieveAndMigrate,
  ].some((profile) => descheduler?.spec?.profiles?.includes(profile));

  const isSelectDisabled = !isOperatorInstalled || !hasDescheduler || !hasKubeVirtProfile;

  const tooltipContent = useMemo(() => {
    if (!isOperatorInstalled) {
      return t('Install load balance feature first to select a threshold.');
    }

    if (!hasDescheduler) {
      return t(
        'Create a Kube Descheduler with KubeVirtRelieveAndMigrate profile to use this feature.',
      );
    }

    return t('Use KubeVirtRelieveAndMigrate profile in the Kube Descheduler to use this feature.');
  }, [hasDescheduler, isOperatorInstalled, t]);

  const tooltipRef = useRef<HTMLSpanElement>(null);

  return (
    <Stack className="virt-platform-capability-operator-settings-panel__content" hasGutter>
      <StackItem>
        <Content component={ContentVariants.small}>
          {t(
            'The Kube Descheduler Operator provides the ability to evict a running Pod so that the Pod can be rescheduled onto a more suitable Node.',
          )}
        </Content>
      </StackItem>
      <StackItem>{t('You can set a target balance level to guide the process.')}</StackItem>
      <StackItem>
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
          <FlexItem>
            <span ref={tooltipRef}>
              <SimpleSelect
                initialOptions={deviationThresholdSelectOptions}
                isDisabled={isSelectDisabled}
                onSelect={handleDeviationThresholdChange}
                placeholder={t('Select threshold')}
              />
            </span>
          </FlexItem>
          <FlexItem>
            <DeschedulerThresholdHelp />
          </FlexItem>
        </Flex>
        {isSelectDisabled && <Tooltip content={tooltipContent} triggerRef={tooltipRef} />}
      </StackItem>
    </Stack>
  );
};

export default CapabilityOperatorDeschedulerSettings;
