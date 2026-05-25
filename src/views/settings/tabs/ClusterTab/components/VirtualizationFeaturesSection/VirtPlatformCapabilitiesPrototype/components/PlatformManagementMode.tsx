import React, { FC, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Flex,
  FlexItem,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Switch,
} from '@patternfly/react-core';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';

import AutopilotHelpIcon from './AutopilotHelpIcon';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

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
      aria-label={isGlobalAutopilotEnabled ? t('Disable autopilot') : t('Enable autopilot')}
      data-test="virt-platform-global-autopilot"
      id="virt-platform-global-autopilot"
      isChecked={isGlobalAutopilotEnabled}
      isDisabled={isControlDisabled}
      onChange={handleSwitchChange}
    />
  );

  return (
    <>
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        className="virt-platform-management-mode"
        gap={{ default: 'gapSm' }}
        justifyContent={{ default: 'justifyContentFlexEnd' }}
      >
        <FlexItem>
          <Label color={isGlobalAutopilotEnabled ? 'green' : 'grey'} isCompact>
            {isGlobalAutopilotEnabled ? t('Autopilot managed') : t('Manual configuration')}
          </Label>
        </FlexItem>
        <FlexItem>
          <InsufficientPermissionsTooltip showTooltip={showPermissionTooltip}>
            {managementSwitch}
          </InsufficientPermissionsTooltip>
        </FlexItem>
        <FlexItem>
          <AutopilotHelpIcon />
        </FlexItem>
      </Flex>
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
