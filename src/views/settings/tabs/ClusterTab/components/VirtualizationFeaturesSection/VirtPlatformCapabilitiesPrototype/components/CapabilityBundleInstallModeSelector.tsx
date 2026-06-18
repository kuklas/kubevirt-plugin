import React, { FC, ReactNode } from 'react';
import classNames from 'classnames';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Label, Radio } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { getCustomBundleSelectionDescription } from '../utils/getInventoryCapabilityTerminology';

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
  const { layoutVariantId } = useVirtCapabilityDemo();

  const renderModeOption = (
    mode: BundleInstallMode,
    label: ReactNode,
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
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
            <span>{t('Virtualization bundle')}</span>
            <Label color="blue" isCompact>
              {t('Recommended')}
            </Label>
          </Flex>,
          t('Install the Virtualization bundle in one step.'),
          'virt-platform-bundle-install-mode-recommended',
        )}
        {renderModeOption(
          'advanced',
          t('Custom selection'),
          getCustomBundleSelectionDescription(layoutVariantId, t),
          'virt-platform-bundle-install-mode-advanced',
        )}
      </Flex>
    </div>
  );
};

export default CapabilityBundleInstallModeSelector;
