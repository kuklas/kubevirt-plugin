import { TFunction } from 'i18next';

import { LabelProps } from '@patternfly/react-core';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import {
  getAutopilotAssetRollup,
  resolveCapabilityAssetStates,
} from './resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from './types';

export type CapabilityAutopilotMode = 'managed' | 'opted-out';

export type CapabilityAutopilotHealth = 'failed' | 'healthy' | 'needs-attention' | 'waiting';

export type CapabilityAutopilotDisplay = {
  color: LabelProps['color'];
  expandedSummary: string;
  health?: CapabilityAutopilotHealth;
  label: string;
  mode: CapabilityAutopilotMode;
  requiresAttentionIcon: boolean;
};

const requiresAttentionIconForHealth = (health?: CapabilityAutopilotHealth): boolean =>
  health !== undefined && health !== 'healthy';

/** Autopilot column: policy state (separate from operator install status in the Operators column). */
export const getCapabilityAutopilotDisplay = (
  capability: CapabilityInventoryItem,
  isGlobalAutopilotEnabled: boolean,
  t: TFunction,
  disabledAssets?: Record<string, boolean>,
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>,
): CapabilityAutopilotDisplay => {
  if (!capability.autopilotEnabled) {
    const expandedSummary = !isGlobalAutopilotEnabled
      ? t(
          'Autopilot is off for this cluster. Turn on autopilot for this feature, or enable cluster autopilot first.',
        )
      : t(
          'Autopilot does not manage this capability. Select Allow autopilot or remove the opt-out annotation on HyperConverged.',
        );

    return {
      color: 'grey',
      expandedSummary,
      label: t('Off'),
      mode: 'opted-out',
      requiresAttentionIcon: false,
    };
  }

  const onLabel = t('On');

  const rollup = getAutopilotAssetRollup(
    resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
  );

  if (capability.installStatus === 'degraded' || rollup.error > 0) {
    return {
      color: 'red',
      expandedSummary: t(
        'An operator failed or a configured object could not be applied. Check configured objects and operator links below.',
      ),
      health: 'failed',
      label: onLabel,
      mode: 'managed',
      requiresAttentionIcon: requiresAttentionIconForHealth('failed'),
    };
  }

  if (capability.installStatus === 'missing') {
    return {
      color: 'blue',
      expandedSummary: t(
        'Operators are not installed yet. Autopilot is on and will manage this capability after you install them from the Software Catalog.',
      ),
      health: 'waiting',
      label: onLabel,
      mode: 'managed',
      requiresAttentionIcon: requiresAttentionIconForHealth('waiting'),
    };
  }

  if (capability.installStatus === 'installing') {
    return {
      color: 'blue',
      expandedSummary: t(
        'Operators are still installing. Autopilot will apply configured objects when installation finishes.',
      ),
      health: 'waiting',
      label: onLabel,
      mode: 'managed',
      requiresAttentionIcon: requiresAttentionIconForHealth('waiting'),
    };
  }

  if (rollup.excluded > 0 || rollup.filtered > 0) {
    return {
      color: 'orange',
      expandedSummary: t(
        'Some configured objects are waiting or opted out. Expand the row for details on each object.',
      ),
      health: 'needs-attention',
      label: onLabel,
      mode: 'managed',
      requiresAttentionIcon: requiresAttentionIconForHealth('needs-attention'),
    };
  }

  return {
    color: 'green',
    expandedSummary: t(
      'Autopilot is managing this capability. All configured objects are applied.',
    ),
    health: 'healthy',
    label: onLabel,
    mode: 'managed',
    requiresAttentionIcon: false,
  };
};
