import React, { FC } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { PopoverPosition, Stack, StackItem } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { getOperatorCatalogLabel } from '../utils/getOperatorCatalogLabel';
import { getOperatorCatalogUrl } from '../utils/getOperatorCatalogUrl';
import { CapabilityInventoryItem } from '../utils/types';

type CapabilityCardHelpIconProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityCardHelpIcon: FC<CapabilityCardHelpIconProps> = ({ capability }) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();

  const learnMoreLinks = capability.operators.map((operatorName) => ({
    label: getOperatorCatalogLabel(operatorName, t),
    operatorName,
    url: getOperatorCatalogUrl(operatorName, operatorDetailsMap, operatorItemsMap, activeNamespace),
  }));

  const bodyContent = (
    <Stack className="virt-platform-capability-card__help-content" hasGutter>
      <StackItem>{capability.helpBody}</StackItem>
      {learnMoreLinks.map(({ label, operatorName, url }) => (
        <StackItem key={operatorName}>
          <SettingsLink forceExternal showExternalIcon to={url}>
            {learnMoreLinks.length === 1
              ? t('Learn more')
              : t('Learn more about {{name}}', { name: label })}
          </SettingsLink>
        </StackItem>
      ))}
    </Stack>
  );

  return (
    <HelpTextIcon
      bodyContent={bodyContent}
      hasAutoWidth
      helpIconClassName="virt-platform-capability-card__help"
      position={PopoverPosition.right}
    />
  );
};

export default CapabilityCardHelpIcon;
