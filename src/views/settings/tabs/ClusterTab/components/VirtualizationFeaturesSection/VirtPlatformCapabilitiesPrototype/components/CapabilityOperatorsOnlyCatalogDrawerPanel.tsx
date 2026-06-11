import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Content, ContentVariants, Title } from '@patternfly/react-core';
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

import CapabilityOperatorsOnlyCatalogDrawerMetadata from './CapabilityOperatorsOnlyCatalogDrawerMetadata';

type CapabilityOperatorsOnlyCatalogDrawerPanelProps = {
  entry: CapabilityOperatorCatalogEntry;
};

const CapabilityOperatorsOnlyCatalogDrawerPanel: FC<
  CapabilityOperatorsOnlyCatalogDrawerPanelProps
> = ({ entry }) => {
  const { t } = useKubevirtTranslation();
  const { operatorRow } = entry;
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
      <div className="virt-platform-operator-catalog-drawer__scroll">
        <div className="modal-body-inner-shadow-covers">
          <div className="co-catalog-page__overlay-body">
            <div className="virt-platform-operator-catalog-drawer__body-columns">
              <div className="virt-platform-operator-catalog-drawer__metadata-column">
                <CapabilityOperatorsOnlyCatalogDrawerMetadata
                  entry={entry}
                  installLabelDisplay={installLabelDisplay}
                  lifecycleDisplay={lifecycleDisplay}
                  operatorItem={operatorItem}
                  updatePlanLabel={updatePlanLabel}
                />
              </div>
              <div className="virt-platform-operator-catalog-drawer__details-column">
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CapabilityOperatorsOnlyCatalogDrawerPanel;
