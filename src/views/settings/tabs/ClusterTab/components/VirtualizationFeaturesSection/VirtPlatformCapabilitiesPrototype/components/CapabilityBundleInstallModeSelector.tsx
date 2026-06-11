import React, { FC } from 'react';
import classNames from 'classnames';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Radio } from '@patternfly/react-core';

export type BundleInstallMode = 'advanced' | 'recommended';

type CapabilityBundleInstallModeSelectorProps = {
  installMode: BundleInstallMode;
  onInstallModeChange: (mode: BundleInstallMode) => void;
};

const CapabilityBundleInstallModeSelector: FC<CapabilityBundleInstallModeSelectorProps> = ({
  installMode,
  onInstallModeChange,
}) => {
  const { t } = useKubevirtTranslation();

  const renderModeOption = (
    mode: BundleInstallMode,
    label: string,
    body: string,
    testId: string,
  ) => (
    <FlexItem flex={{ default: 'flex_1' }} key={mode}>
      <div
        className={classNames('virt-platform-bundle-install-choice__mode-option', {
          'virt-platform-bundle-install-choice__mode-option--selected': installMode === mode,
        })}
      >
        <Radio
          body={body}
          data-test={testId}
          id={`virt-platform-bundle-install-mode-${mode}`}
          isChecked={installMode === mode}
          label={label}
          name="virt-platform-bundle-install-mode"
          onChange={() => onInstallModeChange(mode)}
        />
      </div>
    </FlexItem>
  );

  return (
    <div className="virt-platform-bundle-install-choice__mode-selector" role="radiogroup">
      <Flex
        className="virt-platform-bundle-install-choice__mode-options"
        direction={{ default: 'column', md: 'row' }}
        gap={{ default: 'gapMd' }}
      >
        {renderModeOption(
          'recommended',
          t('Recommended bundle'),
          t('Install the full Assisted Installer bundle in one step.'),
          'virt-platform-bundle-install-mode-recommended',
        )}
        {renderModeOption(
          'advanced',
          t('Advanced'),
          t('Pick individual features and operators to install.'),
          'virt-platform-bundle-install-mode-advanced',
        )}
      </Flex>
    </div>
  );
};

export default CapabilityBundleInstallModeSelector;
