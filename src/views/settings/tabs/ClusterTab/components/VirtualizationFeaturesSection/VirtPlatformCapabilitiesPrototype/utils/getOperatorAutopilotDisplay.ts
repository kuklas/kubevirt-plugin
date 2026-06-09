import { TFunction } from 'i18next';

import { LabelProps } from '@patternfly/react-core';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { getOperatorManagedAssets } from './getOperatorManagedAssets';
import { getAutopilotAssetRollup } from './resolveCapabilityAssetStates';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

export type OperatorAutopilotDisplay = {
  color: LabelProps['color'];
  expandedSummary: string;
  label: string;
  requiresAttentionIcon: boolean;
};

export const getOperatorAutopilotDisplay = (
  capability: CapabilityInventoryItem,
  operatorName: VirtualizationFeatureOperators,
  operatorStatus: CapabilityInstallStatus,
  operatorAutopilotEnabled: boolean,
  isGlobalAutopilotEnabled: boolean,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  t: TFunction,
): OperatorAutopilotDisplay => {
  if (!operatorAutopilotEnabled) {
    let expandedSummary = t(
      'Autopilot does not manage this operator. Select Allow autopilot to include it again.',
    );

    if (!capability.autopilotEnabled) {
      expandedSummary = t(
        'Autopilot is off for this feature. Turn on autopilot for the feature first.',
      );
    } else if (!isGlobalAutopilotEnabled) {
      expandedSummary = t(
        'Autopilot is off for this cluster. Turn on autopilot for this operator, or enable cluster autopilot first.',
      );
    }

    return {
      color: 'grey',
      expandedSummary,
      label: t('Off'),
      requiresAttentionIcon: false,
    };
  }

  const onLabel = t('On');
  const assets = getOperatorManagedAssets(
    capability,
    operatorName,
    disabledAssets,
    disabledOperators,
  );
  const rollup = getAutopilotAssetRollup(assets);

  if (operatorStatus === 'degraded' || rollup.error > 0) {
    return {
      color: 'red',
      expandedSummary: t(
        'This operator failed or a configured object could not be applied. Check configured objects below.',
      ),
      label: onLabel,
      requiresAttentionIcon: true,
    };
  }

  if (operatorStatus === 'missing') {
    return {
      color: 'blue',
      expandedSummary: t(
        'Operator is not installed yet. Autopilot is on and will manage it after installation.',
      ),
      label: onLabel,
      requiresAttentionIcon: true,
    };
  }

  if (operatorStatus === 'installing') {
    return {
      color: 'blue',
      expandedSummary: t(
        'Operator is still installing. Autopilot will apply configured objects when installation finishes.',
      ),
      label: onLabel,
      requiresAttentionIcon: true,
    };
  }

  if (rollup.excluded > 0 || rollup.filtered > 0) {
    return {
      color: 'orange',
      expandedSummary: t(
        'Some configured objects are waiting or opted out. Expand this operator for details.',
      ),
      label: onLabel,
      requiresAttentionIcon: true,
    };
  }

  return {
    color: 'green',
    expandedSummary: t('Autopilot is managing this operator. All configured objects are applied.'),
    label: onLabel,
    requiresAttentionIcon: false,
  };
};
