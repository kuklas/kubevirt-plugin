import React, { FC } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { PopoverPosition } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';

type AutopilotHelpIconProps = {
  showPartialAutopilotHint?: boolean;
};

const AutopilotHelpIcon: FC<AutopilotHelpIconProps> = ({ showPartialAutopilotHint = false }) => {
  const { t } = useKubevirtTranslation();

  return (
    <HelpTextIcon
      bodyContent={
        <>
          {t(
            'Configures recommended platform capabilities on this cluster when they are installed.',
          )}
          {showPartialAutopilotHint && (
            <>
              <br />
              <br />
              {t(
                'Cluster autopilot is off. Autopilot can still be on for individual features or operators in the table below.',
              )}
            </>
          )}
          <br />
          <br />
          <SettingsLink
            forceExternal
            showExternalIcon
            to={documentationURL.VIRT_AUTOPILOT_MANAGING}
          >
            {t('Learn more')}
          </SettingsLink>
        </>
      }
      buttonAriaLabel={t('About autopilot')}
      hasAutoWidth
      helpIconClassName="virt-platform-autopilot-help"
      position={PopoverPosition.right}
    />
  );
};

export default AutopilotHelpIcon;
