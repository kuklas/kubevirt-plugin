import React, { FC } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { PopoverPosition, Stack, StackItem } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';

const AutopilotHelpIcon: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <HelpTextIcon
      bodyContent={
        <Stack className="virt-platform-autopilot-help__content" hasGutter>
          <StackItem>
            {t(
              'Autopilot automatically installs missing platform operators and applies recommended configuration when you allow it; turn it off to configure capabilities yourself.',
            )}
          </StackItem>
          <StackItem>
            <SettingsLink
              forceExternal
              showExternalIcon
              to={documentationURL.VIRTUALIZATION_WHAT_YOU_CAN_DO}
            >
              {t('Learn more')}
            </SettingsLink>
          </StackItem>
        </Stack>
      }
      buttonAriaLabel={t('What is autopilot?')}
      hasAutoWidth
      helpIconClassName="virt-platform-autopilot-help"
      position={PopoverPosition.right}
    />
  );
};

export default AutopilotHelpIcon;
