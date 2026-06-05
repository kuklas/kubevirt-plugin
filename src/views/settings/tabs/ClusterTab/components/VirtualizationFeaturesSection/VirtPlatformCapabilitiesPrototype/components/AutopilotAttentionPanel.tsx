import React, { FC, useMemo } from 'react';

import { ALL_VIRT_ALERTS_URL_PARAMS } from '@kubevirt-utils/components/AlertsCard/utils/constants';
import { getAlertsPath } from '@kubevirt-utils/constants/prometheus';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace, useActivePerspective } from '@openshift-console/dynamic-plugin-sdk';
import { Alert, AlertVariant, Stack, StackItem } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';

import { getCapabilitiesNeedingAttention } from '../utils/getCapabilitiesNeedingAttention';
import { CapabilityInventoryItem } from '../utils/types';

import CapabilityOperatorIssueLinks from './CapabilityOperatorIssueLinks';
import CapabilityStatusLabel from './CapabilityStatusLabel';

type AutopilotAttentionPanelProps = {
  items: CapabilityInventoryItem[];
};

const AutopilotAttentionPanel: FC<AutopilotAttentionPanelProps> = ({ items }) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const [perspective] = useActivePerspective();

  const attentionItems = useMemo(() => getCapabilitiesNeedingAttention(items), [items]);

  const alertsPath = useMemo(
    () => getAlertsPath(perspective, activeNamespace, ALL_VIRT_ALERTS_URL_PARAMS),
    [activeNamespace, perspective],
  );

  if (attentionItems.length === 0) {
    return null;
  }

  return (
    <Alert
      className="virt-platform-autopilot-attention"
      isInline
      title={t('Needs attention')}
      variant={AlertVariant.warning}
    >
      <Stack hasGutter>
        {attentionItems.map((capability) => (
          <StackItem key={capability.id}>
            <CapabilityStatusLabel status={capability.installStatus} />{' '}
            <strong>{capability.title}</strong>
            <div className="virt-platform-autopilot-attention__links">
              <CapabilityOperatorIssueLinks capability={capability} compact />
            </div>
          </StackItem>
        ))}
        <StackItem>
          <SettingsLink isInline to={alertsPath}>
            {t('View alerts')}
          </SettingsLink>
        </StackItem>
      </Stack>
    </Alert>
  );
};

export default AutopilotAttentionPanel;
