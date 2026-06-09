import React, { FC } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { PopoverPosition } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';

import { CapabilityInventoryItem } from '../utils/types';

type CapabilityCardHelpIconProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityCardHelpIcon: FC<CapabilityCardHelpIconProps> = ({ capability }) => {
  const { t } = useKubevirtTranslation();

  const bodyContent = (
    <>
      {capability.description}
      <br />
      <br />
      <SettingsLink forceExternal showExternalIcon to={documentationURL.OPERATIONS}>
        {t('Learn more')}
      </SettingsLink>
    </>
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
