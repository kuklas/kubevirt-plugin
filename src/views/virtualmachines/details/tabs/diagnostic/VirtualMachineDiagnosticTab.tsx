import React, { FC, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom-v5-compat';
import { useLocation } from 'react-router-dom-v5-compat';

import { VirtualMachineDetailsTab } from '@kubevirt-utils/constants/tabs-constants';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, Stack, StackItem, Tab, Tabs, TabTitleText, Title } from '@patternfly/react-core';
import { NavPageComponentProps } from '@virtualmachines/details/utils/types';

import VirtualMachineDiagnosticSummaryCards from './components/VirtualMachineDiagnosticSummaryCards';
import useDiagnosticData from './hooks/useDianosticData';
import VirtualMachineDiagnosticTabIssues from './tables/VirtualMachineDiagnosticTabIssues';
import { DiagnosticSeverityFilter } from './utils/diagnosticConditionSeverity';
import { countDiagnosticsSummaryRows } from './utils/diagnosticSummaryCounts';
import { createURLDiagnostic } from './utils/utils';
import VirtualMachineLogViewer from './VirtualMachineLogViewer/VirtualMachineLogViewer';

import './virtual-machine-diagnostic-tab.scss';

const VirtualMachineDiagnosticTab: FC<NavPageComponentProps> = ({ obj: vm }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useKubevirtTranslation();
  const { conditions, dataVolumesStatuses, volumeSnapshotStatuses } = useDiagnosticData(vm);
  const [activeTabKey, setActiveTabKey] = useState<string>();
  const [issuesStatusFilter, setIssuesStatusFilter] = useState<DiagnosticSeverityFilter>('all');

  const summaryCounts = useMemo(
    () => countDiagnosticsSummaryRows(conditions, dataVolumesStatuses, volumeSnapshotStatuses),
    [conditions, dataVolumesStatuses, volumeSnapshotStatuses],
  );

  useEffect(() => {
    setActiveTabKey(
      location?.pathname?.endsWith(VirtualMachineDetailsTab.Logs)
        ? VirtualMachineDetailsTab.Logs
        : VirtualMachineDetailsTab.Tables,
    );
  }, [location.pathname]);

  return (
    <div className="VirtualMachineDiagnosticTab--main">
      <div className="VirtualMachineDiagnosticTab--body">
        <Tabs
          onSelect={(_, key: string) => {
            navigate(createURLDiagnostic(location.pathname, key));
            setActiveTabKey(key);
          }}
          activeKey={activeTabKey}
          className="VirtualMachineDiagnosticTab--main__tabs"
          isVertical
        >
          <Tab
            className="VirtualMachineDiagnosticTab--main__content"
            data-test-id="vm-diagnostics-status-conditions"
            eventKey={VirtualMachineDetailsTab.Tables}
            title={<TabTitleText>{t('Status & Conditions')}</TabTitleText>}
          >
            <Stack className="VirtualMachineDiagnosticTab--overview" hasGutter>
              <StackItem>
                <Title className="VirtualMachineDiagnosticTab--page-title" headingLevel="h2">
                  {t('Diagnostics overview')}
                </Title>
                <Content className="VirtualMachineDiagnosticTab--page-desc">
                  {t(
                    'Review virtual machine health from status conditions, volume snapshot eligibility, and DataVolume import state.',
                  )}
                </Content>
              </StackItem>
              <StackItem>
                <VirtualMachineDiagnosticSummaryCards
                  counts={summaryCounts}
                  onSelect={(filter) => setIssuesStatusFilter(filter)}
                  selectedFilter={issuesStatusFilter}
                />
              </StackItem>
              <StackItem isFilled={false}>
                <VirtualMachineDiagnosticTabIssues
                  conditions={conditions}
                  dataVolumesStatuses={dataVolumesStatuses}
                  onStatusFilterChange={setIssuesStatusFilter}
                  statusFilter={issuesStatusFilter}
                  vm={vm}
                  volumeSnapshotStatuses={volumeSnapshotStatuses}
                />
              </StackItem>
            </Stack>
          </Tab>
          <Tab
            className="VirtualMachineDiagnosticTab--main__content"
            data-test-id="vm-diagnostics-guest-system-log"
            eventKey={VirtualMachineDetailsTab.Logs}
            title={<TabTitleText>{t('Guest system log')}</TabTitleText>}
          >
            <VirtualMachineLogViewer
              connect={activeTabKey === VirtualMachineDetailsTab.Logs}
              vm={vm}
            />
          </Tab>
        </Tabs>
      </div>
    </div>
  );
};

export default VirtualMachineDiagnosticTab;
