import React, { FC, useCallback, useMemo } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Divider, Flex, FlexItem } from '@patternfly/react-core';
import { PopoverPosition } from '@patternfly/react-core';

import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { getCapabilityInstallSummaryHint } from '../utils/getCapabilitySummaryText';
import { getOperatorCatalogLabel } from '../utils/getOperatorCatalogLabel';
import { CapabilityInventoryItem } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import GlobalAutopilotControl from './GlobalAutopilotControl';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';
import RecommendedInstallationHelpContent from './RecommendedInstallationHelpContent';

type BundleOperatorsInstallBarProps = {
  canManageAutopilot: boolean;
  installButtonLabel?: string;
  items: CapabilityInventoryItem[];
  manualAutopilotOperatorCount: number;
  onRequestGlobalOptOut: () => void;
  showGlobalAutopilotControl?: boolean;
};

const BundleOperatorsInstallBar: FC<BundleOperatorsInstallBarProps> = ({
  canManageAutopilot,
  installButtonLabel,
  items,
  manualAutopilotOperatorCount,
  onRequestGlobalOptOut,
  showGlobalAutopilotControl = true,
}) => {
  const { t } = useKubevirtTranslation();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle } =
    useInstallPlatformBundle();

  const missingOperators = useMemo(() => {
    const set = new Set(
      filterBundleOperatorNames(
        items.filter((item) => item.installStatus === 'missing').flatMap((item) => item.operators),
      ),
    );
    return Array.from(set);
  }, [items]);

  const operatorsByCapability = useMemo(
    () =>
      items.map((item) => ({
        operators: filterBundleOperatorNames(item.operators).map((operatorName) =>
          getOperatorCatalogLabel(operatorName, t),
        ),
        title: item.title,
      })),
    [items, t],
  );

  const canInstallSomething = missingOperators.length > 0;

  const installSummaryHint = useMemo(() => getCapabilityInstallSummaryHint(items, t), [items, t]);

  const doInstallMissing = useCallback(() => {
    installBundle(buildOperatorsToInstall(missingOperators));
  }, [installBundle, missingOperators]);

  const action = useMemo(() => {
    if (!canInstallOperatorsLoaded) {
      return <span className="virt-platform-capability-table__action-muted">—</span>;
    }

    if (!canInstallOperators) {
      return (
        <InsufficientPermissionsTooltip showTooltip>
          <span className="virt-platform-capability-table__action-muted">—</span>
        </InsufficientPermissionsTooltip>
      );
    }

    return (
      <Button
        isDisabled={!canInstallSomething}
        onClick={doInstallMissing}
        variant={ButtonVariant.primary}
      >
        {installButtonLabel ?? t('Install recommended')}
      </Button>
    );
  }, [
    canInstallOperators,
    canInstallOperatorsLoaded,
    canInstallSomething,
    doInstallMissing,
    installButtonLabel,
    t,
  ]);

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-toolbar"
      gap={{ default: 'gapSm' }}
      wrap="wrap"
    >
      <FlexItem>{t('Recommended installation')}</FlexItem>
      {installSummaryHint && (
        <FlexItem className="virt-platform-capability-toolbar__install-summary">
          {installSummaryHint}
        </FlexItem>
      )}
      <FlexItem>
        <HelpTextIcon
          bodyContent={
            <RecommendedInstallationHelpContent operatorsByCapability={operatorsByCapability} />
          }
          buttonAriaLabel={t('About recommended installation')}
          className="virt-platform-recommended-installation-help-popover"
          hasAutoWidth
          headerContent={t('Requirements and dependencies')}
          helpIconClassName="virt-platform-recommended-installation-help"
          position={PopoverPosition.right}
        />
      </FlexItem>
      <FlexItem>{action}</FlexItem>
      {showGlobalAutopilotControl && (
        <>
          <FlexItem className="virt-platform-capability-toolbar__divider">
            <Divider orientation={{ default: 'vertical' }} />
          </FlexItem>
          <FlexItem>
            <GlobalAutopilotControl
              canManageAutopilot={canManageAutopilot}
              manualAutopilotOperatorCount={manualAutopilotOperatorCount}
              onRequestGlobalOptOut={onRequestGlobalOptOut}
            />
          </FlexItem>
        </>
      )}
    </Flex>
  );
};

export default BundleOperatorsInstallBar;
