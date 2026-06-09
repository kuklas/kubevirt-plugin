import React, { FC, useMemo } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { PopoverPosition } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { getOperatorCatalogUrl } from '../utils/getOperatorCatalogUrl';
import { getOperatorHelpDescription } from '../utils/getOperatorHelpDescription';

type CapabilityOperatorHelpIconProps = {
  operatorName: VirtualizationFeatureOperators;
};

const CapabilityOperatorHelpIcon: FC<CapabilityOperatorHelpIconProps> = ({ operatorName }) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();

  const description = useMemo(() => getOperatorHelpDescription(operatorName, t), [operatorName, t]);

  const learnMoreUrl = useMemo(
    () =>
      getOperatorCatalogUrl(operatorName, operatorDetailsMap, operatorItemsMap, activeNamespace),
    [activeNamespace, operatorDetailsMap, operatorItemsMap, operatorName],
  );

  return (
    <HelpTextIcon
      bodyContent={
        <>
          {description}
          <br />
          <br />
          <SettingsLink forceExternal showExternalIcon to={learnMoreUrl}>
            {t('Learn more')}
          </SettingsLink>
        </>
      }
      hasAutoWidth
      helpIconClassName="virt-platform-capability-operator-help-icon"
      position={PopoverPosition.right}
    />
  );
};

export default CapabilityOperatorHelpIcon;
