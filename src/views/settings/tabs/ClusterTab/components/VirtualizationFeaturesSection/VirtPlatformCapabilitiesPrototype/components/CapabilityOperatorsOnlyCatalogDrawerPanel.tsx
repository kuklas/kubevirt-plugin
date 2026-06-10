import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import {
  Content,
  ContentVariants,
  Flex,
  FlexItem,
  Grid,
  GridItem,
  Title,
} from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import { getOperatorInstallLabelDisplay } from '../utils/getInstallStatusLabelDisplay';
import { getOperatorCatalogUrl } from '../utils/getOperatorCatalogUrl';
import { getOperatorHelpDescription } from '../utils/getOperatorHelpDescription';
import {
  getOperatorLifecycleDisplay,
  getOperatorUpdatePlanLabel,
} from '../utils/getOperatorLifecycleDisplay';
import { OperatorUninstallTarget } from '../utils/types';

import CapabilityOperatorExpandedActionsMenu from './CapabilityOperatorExpandedActionsMenu';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorsOnlyCatalogDrawerInstallButton from './CapabilityOperatorsOnlyCatalogDrawerInstallButton';
import CapabilityOperatorsOnlyCatalogDrawerMetadata from './CapabilityOperatorsOnlyCatalogDrawerMetadata';

type CapabilityOperatorsOnlyCatalogDrawerPanelProps = {
  canManageAutopilot: boolean;
  entry: CapabilityOperatorCatalogEntry;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onSetOperatorAlternativeSolution: (enabled: boolean) => void;
};

const CapabilityOperatorsOnlyCatalogDrawerPanel: FC<
  CapabilityOperatorsOnlyCatalogDrawerPanelProps
> = ({
  canManageAutopilot,
  entry,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onSetOperatorAlternativeSolution,
}) => {
  const { t } = useKubevirtTranslation();
  const { capability, operatorRow } = entry;
  const [activeNamespace] = useActiveNamespace();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();

  const installLabelDisplay = useMemo(
    () => getOperatorInstallLabelDisplay(operatorRow, t),
    [operatorRow, t],
  );
  const description = useMemo(
    () => getOperatorHelpDescription(operatorRow.operatorName, t),
    [operatorRow.operatorName, t],
  );
  const catalogUrl = useMemo(
    () =>
      getOperatorCatalogUrl(
        operatorRow.operatorName,
        operatorDetailsMap,
        operatorItemsMap,
        activeNamespace,
      ),
    [activeNamespace, operatorDetailsMap, operatorItemsMap, operatorRow.operatorName],
  );
  const operatorItem = operatorItemsMap?.[operatorRow.operatorName]?.[0];
  const lifecycleInstallStatus = operatorRow.usingAlternativeSolution
    ? 'missing'
    : operatorRow.status;
  const lifecycleDisplay = useMemo(
    () =>
      getOperatorLifecycleDisplay({
        isLiveScenario,
        operatorInstallStatus: lifecycleInstallStatus,
        operatorItem,
        operatorName: operatorRow.operatorName,
      }),
    [isLiveScenario, lifecycleInstallStatus, operatorItem, operatorRow.operatorName],
  );
  const updatePlanLabel = useMemo(
    () => getOperatorUpdatePlanLabel(lifecycleDisplay.updatePlan, t),
    [lifecycleDisplay.updatePlan, t],
  );

  return (
    <div className="virt-platform-operator-catalog-drawer__content">
      <div className="virt-platform-operator-catalog-drawer__toolbar">
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapMd' }}>
          <FlexItem className="virt-platform-operator-catalog-drawer__install">
            <CapabilityOperatorsOnlyCatalogDrawerInstallButton entry={entry} />
          </FlexItem>
          <FlexItem align={{ default: 'alignRight' }} grow={{ default: 'grow' }}>
            <Flex justifyContent={{ default: 'justifyContentFlexEnd' }}>
              <FlexItem>
                <CapabilityOperatorExpandedActionsMenu
                  canManageAutopilot={canManageAutopilot}
                  capability={capability}
                  copyVariant="operators-only"
                  onRequestOperatorOptOut={onRequestOperatorOptOut}
                  onRequestUninstall={onRequestOperatorUninstall}
                  onSetOperatorAlternativeSolution={onSetOperatorAlternativeSolution}
                  operatorAutopilotEnabled={false}
                  operatorLabel={operatorRow.label}
                  operatorName={operatorRow.operatorName}
                  operatorRow={operatorRow}
                  operatorStatus={operatorRow.status}
                />
              </FlexItem>
            </Flex>
          </FlexItem>
        </Flex>
      </div>
      <div className="virt-platform-operator-catalog-drawer__scroll">
        <div className="modal-body-inner-shadow-covers">
          <div className="co-catalog-page__overlay-body">
            <Grid hasGutter>
              <GridItem sm={6}>
                <CapabilityOperatorsOnlyCatalogDrawerMetadata
                  entry={entry}
                  installLabelDisplay={installLabelDisplay}
                  lifecycleDisplay={lifecycleDisplay}
                  operatorItem={operatorItem}
                  updatePlanLabel={updatePlanLabel}
                />
              </GridItem>
              <GridItem sm={6}>
                <Title
                  className="virt-platform-operator-catalog-drawer__section-title"
                  headingLevel="h2"
                >
                  {t('Description')}
                </Title>
                <Content component={ContentVariants.p}>{description}</Content>
                <Title
                  className="virt-platform-operator-catalog-drawer__section-title"
                  headingLevel="h2"
                >
                  {t('Documentation')}
                </Title>
                <SettingsLink forceExternal showExternalIcon to={catalogUrl}>
                  {t('View in OperatorHub')}
                </SettingsLink>
              </GridItem>
            </Grid>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CapabilityOperatorsOnlyCatalogDrawerPanel;
