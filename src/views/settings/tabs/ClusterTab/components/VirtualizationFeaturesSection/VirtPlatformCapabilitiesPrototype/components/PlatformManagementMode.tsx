import React, { FC, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Flex,
  FlexItem,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Stack,
  StackItem,
  Switch,
} from '@patternfly/react-core';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';

import AutopilotHelpIcon from './AutopilotHelpIcon';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

const AUTOPILOT_SWITCH_LABEL = 'Autopilot manages platform capabilities';

const PlatformManagementMode: FC = () => {
  const { t } = useKubevirtTranslation();
  const {
    canManageAutopilot,
    canManageAutopilotLoaded,
    isGlobalAutopilotEnabled,
    setGlobalAutopilotEnabled,
  } = useVirtPlatformCapabilitiesAutopilot();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const showPermissionTooltip = canManageAutopilotLoaded && !canManageAutopilot;
  const isControlDisabled = !canManageAutopilotLoaded || !canManageAutopilot;
  const switchLabel = t(AUTOPILOT_SWITCH_LABEL);

  const handleSwitchChange = (_event: React.FormEvent<HTMLInputElement>, checked: boolean) => {
    if (checked) {
      setGlobalAutopilotEnabled(true);
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleTakeManualControlConfirm = () => {
    setGlobalAutopilotEnabled(false);
    setIsConfirmOpen(false);
  };

  const managementSwitch = (
    <Switch
      aria-label={switchLabel}
      data-test="virt-platform-global-autopilot"
      id="virt-platform-global-autopilot"
      isChecked={isGlobalAutopilotEnabled}
      isDisabled={isControlDisabled}
      label={switchLabel}
      onChange={handleSwitchChange}
    />
  );

  return (
    <>
      <Stack className="virt-platform-management-mode" hasGutter>
        <StackItem>
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
            <FlexItem>
              <InsufficientPermissionsTooltip showTooltip={showPermissionTooltip}>
                {managementSwitch}
              </InsufficientPermissionsTooltip>
            </FlexItem>
            <FlexItem>
              <AutopilotHelpIcon />
            </FlexItem>
          </Flex>
        </StackItem>
        {!isGlobalAutopilotEnabled && (
          <StackItem>
            <p className="virt-platform-management-mode__helper">
              {t('You install and configure each capability yourself.')}
            </p>
          </StackItem>
        )}
      </Stack>
      <Modal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        variant={ModalVariant.small}
      >
        <ModalHeader title={t('Take manual control?')} />
        <ModalBody>
          {t(
            'Autopilot will stop configuring platform capabilities. You can turn autopilot on or off per capability below. Installed operators remain on the cluster.',
          )}
        </ModalBody>
        <ModalFooter>
          <Button onClick={() => setIsConfirmOpen(false)} variant={ButtonVariant.link}>
            {t('Cancel')}
          </Button>
          <Button onClick={handleTakeManualControlConfirm} variant={ButtonVariant.primary}>
            {t('Take manual control')}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default PlatformManagementMode;
