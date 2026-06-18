import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { filterBundleOperatorNames } from './capabilityOperatorConstants';
import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import {
  getFeatureConfigurationPolicyRollup,
  getOperatorConfigurationPolicy,
} from './getFeatureConfigurationPolicyRollup';
import { getFeatureRecommendationRevision } from './getFeatureRecommendationRevision';
import {
  getFeatureRecommendedSettingsDisplay,
  shouldShowFeatureRecommendedSettingsLink,
} from './getFeatureRecommendedSettingsDisplay';
import { getOperatorRecommendationRevision } from './getOperatorRecommendationRevision';
import { getOperatorRecommendedConfigurationDisplay } from './getRecommendedConfigurationDisplay';
import { RecommendedConfigurationDisplay } from './getRecommendedConfigurationDisplay';
import { ResolveCapabilityAssetOptions } from './resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from './types';

export type ConfigurationMode = 'manual' | 'mixed' | 'not-applicable' | 'recommended';

export type ConfigurationAttentionKind = 'applying' | 'conflict' | 'failure' | 'new-recommendation';

export type ConfigurationModeDisplay = {
  attentionDetail?: string;
  attentionKind?: ConfigurationAttentionKind;
  helpText?: string;
  mode: ConfigurationMode;
  needsAttention: boolean;
  showViewRecommendedSettings?: boolean;
};

const mapRecommendedAttentionKind = (
  settings: RecommendedConfigurationDisplay,
): ConfigurationAttentionKind | undefined => {
  if (settings.kind === 'applying') {
    return 'applying';
  }

  if (settings.kind === 'out-of-sync') {
    return 'conflict';
  }

  if (settings.kind === 'needs-attention') {
    return 'failure';
  }

  return undefined;
};

const needsAttentionFromRecommendedSettings = (display: RecommendedConfigurationDisplay): boolean =>
  display.kind === 'out-of-sync' ||
  display.kind === 'needs-attention' ||
  display.kind === 'applying';

const getManualOperatorRecommendationAttention = (
  capability: CapabilityInventoryItem,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  ignoredOperatorRecommendationRevisionById:
    | Partial<Record<VirtualizationFeatureOperators, string>>
    | undefined,
  t: TFunction,
): null | Pick<
  ConfigurationModeDisplay,
  | 'attentionDetail'
  | 'attentionKind'
  | 'helpText'
  | 'needsAttention'
  | 'showViewRecommendedSettings'
> => {
  const hasPendingRecommendation = filterBundleOperatorNames(capability.operators).some(
    (operatorName) => {
      if (
        getOperatorConfigurationPolicy(capability, operatorName, disabledOperators) !== 'manual'
      ) {
        return false;
      }

      const revision = getOperatorRecommendationRevision(capability.id, operatorName);
      const ignoredRevision = ignoredOperatorRecommendationRevisionById?.[operatorName];

      return !revision.endsWith(':none') && ignoredRevision !== revision;
    },
  );

  if (!hasPendingRecommendation) {
    return null;
  }

  return {
    attentionDetail: t('New recommendation'),
    attentionKind: 'new-recommendation',
    helpText: t(
      'OpenShift Virtualization has an updated recommendation for this feature. Review it, accept it to switch to recommended configuration, or ignore it to keep your custom configuration.',
    ),
    needsAttention: true,
    showViewRecommendedSettings: true,
  };
};

const getManualModeDisplay = (
  capability: CapabilityInventoryItem,
  ignoredRecommendationRevision: string | undefined,
  t: TFunction,
): ConfigurationModeDisplay => {
  const revision = getFeatureRecommendationRevision(capability);

  if (revision.endsWith(':none') || ignoredRecommendationRevision === revision) {
    return {
      helpText: t(
        'You manage configuration for this feature. Drift from the recommendation is expected.',
      ),
      mode: 'manual',
      needsAttention: false,
    };
  }

  return {
    attentionDetail: t('New recommendation'),
    attentionKind: 'new-recommendation',
    helpText: t(
      'OpenShift Virtualization has an updated recommendation for this feature. Review it, accept it to switch to recommended configuration, or ignore it to keep your custom configuration.',
    ),
    mode: 'manual',
    needsAttention: true,
    showViewRecommendedSettings: true,
  };
};

export const getFeatureConfigurationModeDisplay = (
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
  ignoredRecommendationRevision?: string,
  assetOptions?: ResolveCapabilityAssetOptions,
  ignoredOperatorRecommendationRevisionById?: Partial<
    Record<VirtualizationFeatureOperators, string>
  >,
): ConfigurationModeDisplay => {
  if (capability.installStatus === 'missing') {
    return {
      helpText: t('Configuration is available after operators are installed.'),
      mode: 'not-applicable',
      needsAttention: false,
    };
  }

  if (capability.installStatus === 'installing') {
    return {
      attentionDetail: t('Applying…'),
      attentionKind: 'applying',
      helpText: t(
        'OpenShift Virtualization applies recommended configuration when installation completes.',
      ),
      mode: 'recommended',
      needsAttention: true,
    };
  }

  const rollup = getFeatureConfigurationPolicyRollup(capability, disabledOperators);

  if (rollup === 'manual') {
    if (!capability.autopilotEnabled) {
      return getManualModeDisplay(capability, ignoredRecommendationRevision, t);
    }

    const manualAttention = getManualOperatorRecommendationAttention(
      capability,
      disabledOperators,
      ignoredOperatorRecommendationRevisionById,
      t,
    );

    if (manualAttention) {
      return {
        mode: 'manual',
        ...manualAttention,
      };
    }

    return {
      helpText: t(
        'All operators in this feature use custom configuration. Expand operators to switch individual operators to recommended configuration.',
      ),
      mode: 'manual',
      needsAttention: false,
    };
  }

  const settings = getFeatureRecommendedSettingsDisplay(
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
    t,
    assetOptions,
  );

  if (rollup === 'mixed') {
    if (!needsAttentionFromRecommendedSettings(settings)) {
      const manualAttention = getManualOperatorRecommendationAttention(
        capability,
        disabledOperators,
        ignoredOperatorRecommendationRevisionById,
        t,
      );

      if (manualAttention) {
        return {
          mode: 'mixed',
          ...manualAttention,
        };
      }

      return {
        helpText: t(
          'Operators in this feature use a mix of recommended and custom configuration. Expand to manage each operator.',
        ),
        mode: 'mixed',
        needsAttention: false,
      };
    }

    return {
      attentionDetail: settings.label,
      attentionKind: mapRecommendedAttentionKind(settings),
      helpText: settings.helpText,
      mode: 'mixed',
      needsAttention: true,
      showViewRecommendedSettings: shouldShowFeatureRecommendedSettingsLink(settings),
    };
  }

  if (!needsAttentionFromRecommendedSettings(settings)) {
    return {
      helpText:
        settings.kind === 'applied'
          ? t('OpenShift Virtualization maintains and applies recommended settings.')
          : undefined,
      mode: 'recommended',
      needsAttention: false,
    };
  }

  return {
    attentionDetail: settings.label,
    attentionKind: mapRecommendedAttentionKind(settings),
    helpText: settings.helpText,
    mode: 'recommended',
    needsAttention: true,
    showViewRecommendedSettings: shouldShowFeatureRecommendedSettingsLink(settings),
  };
};

export const getOperatorConfigurationModeDisplay = (
  capability: CapabilityInventoryItem,
  operatorRow: CapabilityOperatorRow,
  operatorAutopilotEnabled: boolean,
  assets: ResolvedAutopilotAsset[],
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
  ignoredOperatorRecommendationRevision?: string,
): ConfigurationModeDisplay => {
  if (operatorRow.status === 'missing') {
    return {
      helpText: t('Configuration is available after the operator is installed.'),
      mode: 'not-applicable',
      needsAttention: false,
    };
  }

  if (operatorRow.status === 'installing') {
    return {
      attentionDetail: t('Applying…'),
      attentionKind: 'applying',
      helpText: t(
        'OpenShift Virtualization applies recommended configuration when installation completes.',
      ),
      mode: 'recommended',
      needsAttention: true,
    };
  }

  if (!operatorAutopilotEnabled) {
    if (
      ignoredOperatorRecommendationRevision?.endsWith(':none') ||
      ignoredOperatorRecommendationRevision ===
        getOperatorRecommendationRevision(capability.id, operatorRow.operatorName)
    ) {
      return {
        helpText: t('You use custom configuration for this operator.'),
        mode: 'manual',
        needsAttention: false,
      };
    }

    return {
      attentionDetail: t('New recommendation'),
      attentionKind: 'new-recommendation',
      helpText: t(
        'OpenShift Virtualization has an updated recommendation for this operator. Review it, accept it to switch to recommended configuration, or ignore it to keep your custom configuration.',
      ),
      mode: 'manual',
      needsAttention: true,
      showViewRecommendedSettings: true,
    };
  }

  if (operatorRow.status === 'degraded') {
    return {
      helpText: t('Resolve the operator before configuration can be applied.'),
      mode: 'recommended',
      needsAttention: false,
    };
  }

  const settings = getOperatorRecommendedConfigurationDisplay(
    capability,
    operatorRow.status,
    assets,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
    t,
  );

  if (!needsAttentionFromRecommendedSettings(settings)) {
    return {
      mode: 'recommended',
      needsAttention: false,
    };
  }

  return {
    attentionDetail: settings.label,
    attentionKind: mapRecommendedAttentionKind(settings),
    helpText: settings.helpText,
    mode: 'recommended',
    needsAttention: true,
  };
};
