import React, { useMemo } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { VirtualMachineDetailsTab } from '@kubevirt-utils/constants/tabs-constants';
import useHideYamlTab, { filterYamlTabs } from '@kubevirt-utils/hooks/useHideYamlTab';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import VirtualMachineConfigurationTab from '../tabs/configuration/VirtualMachineConfigurationTab';
import VirtualMachineConsolePage from '../tabs/console/VirtualMachineConsolePage';
import useDiagnosticData from '../tabs/diagnostic/hooks/useDianosticData';
import {
  countDiagnosticsAttentionRows,
  countDiagnosticsSummaryRows,
} from '../tabs/diagnostic/utils/diagnosticSummaryCounts';
import VirtualMachineDiagnosticTab from '../tabs/diagnostic/VirtualMachineDiagnosticTab';
import VirtualMachinePageEventsTab from '../tabs/events/VirtualMachinePageEvents';
import VirtualMachineMetricsTab from '../tabs/metrics/VirtualMachineMetricsTab';
import VirtualMachinesOverviewTab from '../tabs/overview/VirtualMachinesOverviewTab';
import SnapshotListPage from '../tabs/snapshots/SnapshotListPage';
import VirtualMachineYAMLPage from '../tabs/yaml/VirtualMachineYAMLPage';
import { getTabHrefAndName } from '../utils/utils';

type DiagnosticTabSignal = 'critical' | 'none' | 'warning';

export const useVirtualMachineTabs = (vm?: V1VirtualMachine) => {
  const { t } = useKubevirtTranslation();
  const { hideYamlTab } = useHideYamlTab();
  const { conditions, dataVolumesStatuses, volumeSnapshotStatuses } = useDiagnosticData(vm);

  const diagnosticsSummary = useMemo(
    () => countDiagnosticsSummaryRows(conditions, dataVolumesStatuses, volumeSnapshotStatuses),
    [conditions, dataVolumesStatuses, volumeSnapshotStatuses],
  );

  const diagnosticsIssueCount = useMemo(
    () => countDiagnosticsAttentionRows(diagnosticsSummary),
    [diagnosticsSummary],
  );

  const diagnosticsTabSignal = useMemo((): DiagnosticTabSignal => {
    if (diagnosticsSummary.critical > 0) {
      return 'critical';
    }
    if (diagnosticsSummary.warning > 0) {
      return 'warning';
    }
    return 'none';
  }, [diagnosticsSummary]);

  const tabs = useMemo(
    () =>
      filterYamlTabs(
        [
          {
            component: VirtualMachinesOverviewTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Overview, t),
          },
          {
            component: VirtualMachineMetricsTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Metrics, t),
          },
          {
            component: VirtualMachineYAMLPage,
            ...getTabHrefAndName(VirtualMachineDetailsTab.YAML, t),
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Configurations, t),
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.SSH, t),
            isHidden: true,
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.InitialRun, t),
            isHidden: true,
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Storage, t),
            isHidden: true,
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Details, t),
            isHidden: true,
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Metadata, t),
            isHidden: true,
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Network, t),
            isHidden: true,
          },
          {
            component: VirtualMachineConfigurationTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Scheduling, t),
            isHidden: true,
          },
          {
            component: VirtualMachinePageEventsTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Events, t),
          },
          {
            component: VirtualMachineConsolePage,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Console, t),
          },
          {
            component: SnapshotListPage,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Snapshots, t),
          },
          {
            component: VirtualMachineDiagnosticTab,
            ...getTabHrefAndName(VirtualMachineDetailsTab.Diagnostics, t),
            title: React.createElement(
              'span',
              null,
              t('Diagnostics'),
              diagnosticsIssueCount > 0
                ? React.createElement(
                    Label,
                    {
                      className: 'pf-v6-u-ml-sm',
                      color: diagnosticsTabSignal === 'critical' ? 'red' : 'orange',
                      isCompact: true,
                      variant: 'filled',
                    },
                    diagnosticsIssueCount,
                  )
                : null,
            ),
          },
          {
            component: VirtualMachineDiagnosticTab,
            href: `${VirtualMachineDetailsTab.Diagnostics}/${VirtualMachineDetailsTab.Tables}`,
            isHidden: true,
            name: t('Diagnostics'),
          },
          {
            component: VirtualMachineDiagnosticTab,
            href: `${VirtualMachineDetailsTab.Diagnostics}/${VirtualMachineDetailsTab.Logs}`,
            isHidden: true,
            name: t('Diagnostics'),
          },
        ],
        hideYamlTab,
      ),
    [t, hideYamlTab, diagnosticsIssueCount, diagnosticsTabSignal],
  );
  return tabs;
};
