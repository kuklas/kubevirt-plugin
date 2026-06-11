import { useCallback, useMemo } from 'react';

import { ConsoleOperatorConfigModel } from '@kubevirt-utils/models';
import { getName } from '@kubevirt-utils/resources/shared';
import { kubevirtConsole } from '@kubevirt-utils/utils/utils';
import useKubevirtWatchResources from '@multicluster/hooks/useKubevirtWatchResources';
import { useAccessReview } from '@openshift-console/dynamic-plugin-sdk';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';
import { OperatorsToInstall } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { VirtFeatureOperatorItem } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';
import { CONSOLE_OPERATOR_CONFIG_NAME } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtualizationFeaturesWizard/utils/hooks/useCreateOperator/utils/constants';
import { createOperator } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtualizationFeaturesWizard/utils/hooks/useCreateOperator/utils/createOperator';
import { CreateOperatorResources } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtualizationFeaturesWizard/utils/hooks/useCreateOperator/utils/types';
import { getCreateOperatorWatchedResources } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtualizationFeaturesWizard/utils/hooks/useCreateOperator/utils/utils';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';

export const useInstallPlatformBundle = () => {
  const cluster = useSettingsCluster();
  const {
    activeScenario,
    isDisconnectedPreflightComplete,
    requiresDisconnectedPreflight,
    scenarioId,
    simulateDemoBundleInstall,
  } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorItemsMap, operatorResources, operatorResourcesLoaded } =
    useVirtualizationFeaturesContext();
  const resources = useMemo(() => getCreateOperatorWatchedResources(cluster), [cluster]);
  const data = useKubevirtWatchResources<CreateOperatorResources>(resources);

  const [canPatchConsoleOperatorConfig, canPatchConsoleOperatorConfigLoaded] = useAccessReview({
    group: ConsoleOperatorConfigModel.apiGroup,
    name: CONSOLE_OPERATOR_CONFIG_NAME,
    resource: ConsoleOperatorConfigModel.plural,
    verb: 'patch',
  });

  const { operatorGroups, subscriptions } = operatorResources ?? {};
  const consoleOperatorConfig = data?.consoleOperatorConfig?.data;
  const namespaces = data?.namespaces?.data;
  const namespaceNames = namespaces?.map((ns) => getName(ns));

  const createOperatorsResourcesLoaded =
    Object.keys(data)?.every((key) => data?.[key]?.loaded) && operatorResourcesLoaded;

  const demoInstallPermissionOverride = activeScenario.canManageAutopilot;

  const isBundleInstallBlocked = requiresDisconnectedPreflight && !isDisconnectedPreflightComplete;

  const canInstallOperators = (() => {
    if (isBundleInstallBlocked) {
      return false;
    }

    if (!isLiveScenario) {
      return demoInstallPermissionOverride ?? true;
    }

    return (
      canPatchConsoleOperatorConfigLoaded &&
      canPatchConsoleOperatorConfig &&
      createOperatorsResourcesLoaded
    );
  })();

  const canInstallOperatorsLoaded = !isLiveScenario
    ? true
    : canPatchConsoleOperatorConfigLoaded && createOperatorsResourcesLoaded;

  const installBundle = useCallback(
    (toInstall: OperatorsToInstall) => {
      if (!isLiveScenario) {
        simulateDemoBundleInstall(toInstall);
        kubevirtConsole.log('Demo: install platform bundle', toInstall);
        return;
      }

      Object.entries(toInstall)?.forEach(([operatorName, installOperator]) => {
        if (!installOperator) {
          return;
        }

        const operatorItem: VirtFeatureOperatorItem = operatorItemsMap?.[operatorName]?.[0];
        if (!operatorItem) {
          return;
        }

        createOperator(
          operatorItem,
          consoleOperatorConfig,
          canPatchConsoleOperatorConfig,
          namespaceNames,
          operatorGroups,
          subscriptions,
          cluster,
        ).catch((err) => kubevirtConsole.error(err));
      });
    },
    [
      canPatchConsoleOperatorConfig,
      cluster,
      consoleOperatorConfig,
      isLiveScenario,
      namespaceNames,
      operatorGroups,
      operatorItemsMap,
      simulateDemoBundleInstall,
      subscriptions,
    ],
  );

  return {
    canInstallOperators,
    canInstallOperatorsLoaded,
    installBundle,
    isBundleInstallBlocked,
    isInstallReady: createOperatorsResourcesLoaded,
  };
};
