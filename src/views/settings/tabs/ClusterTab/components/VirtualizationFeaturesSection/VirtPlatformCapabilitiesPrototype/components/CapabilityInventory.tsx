import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Alert,
  AlertActionLink,
  AlertVariant,
  Content,
  ContentVariants,
  Skeleton,
  Stack,
  StackItem,
} from '@patternfly/react-core';

import { getCapabilitySummaryText } from '../utils/getCapabilitySummaryText';
import { useCapabilityInventory } from '../utils/useCapabilityInventory';
import { useOneClickPlatformBundleInstall } from '../utils/useOneClickPlatformBundleInstall';

import CapabilityCard from './CapabilityCard';

const CapabilityInventory: FC = () => {
  const { t } = useKubevirtTranslation();
  const {
    canManageAutopilot,
    counts,
    hasDegradedCapabilities,
    hasInstallingCapabilities,
    hasMissingCapabilities,
    isGlobalAutopilotEnabled,
    items,
    loaded,
    setAutopilotEnabled,
  } = useCapabilityInventory();
  const { canInstall, installMissingBundle } = useOneClickPlatformBundleInstall();

  if (!loaded) {
    return <Skeleton height="200px" width="100%" />;
  }

  const summaryText = getCapabilitySummaryText(counts, t);
  const showSuccessOnly = counts.healthy === counts.total;
  const allCapabilitiesMissing = counts.missing === counts.total;
  const installAlertBody = allCapabilitiesMissing
    ? t(
        'Turn on autopilot next to Platform capabilities, then install all {{total}} recommended capabilities below. Operators remain on the cluster after install.',
        { total: counts.total },
      )
    : t(
        'Turn on autopilot next to Platform capabilities, then install the {{missing}} missing capabilities below. Operators remain on the cluster after install.',
        { missing: counts.missing },
      );
  const installActionLabel = allCapabilitiesMissing ? t('Install all') : t('Install missing');

  return (
    <Stack hasGutter>
      {hasDegradedCapabilities && (
        <StackItem>
          <Alert
            isInline
            title={t('Some capabilities need attention')}
            variant={AlertVariant.danger}
          >
            {t(
              'An operator failed to install or is not healthy. Review the cards marked Needs attention, use Learn more to open the operator in Software Catalog, and fix the problem before installing more capabilities.',
            )}
          </Alert>
        </StackItem>
      )}
      {!hasDegradedCapabilities && hasMissingCapabilities && !hasInstallingCapabilities && (
        <StackItem>
          <Alert
            actionLinks={
              canInstall ? (
                <AlertActionLink onClick={installMissingBundle}>
                  {installActionLabel}
                </AlertActionLink>
              ) : undefined
            }
            isInline
            title={t('Recommended platform capabilities')}
            variant={AlertVariant.warning}
          >
            {installAlertBody}
          </Alert>
        </StackItem>
      )}
      {showSuccessOnly && (
        <StackItem>
          <Alert isInline title={t('Platform is ready')} variant={AlertVariant.success}>
            {isGlobalAutopilotEnabled
              ? t(
                  'Autopilot is managing all platform capabilities. Turn off autopilot next to Platform capabilities to configure capabilities yourself.',
                )
              : t(
                  'All capabilities are active. Turn on autopilot per capability on the cards below, or enable autopilot for the whole platform next to Platform capabilities.',
                )}
          </Alert>
        </StackItem>
      )}
      <StackItem>
        <Content className="virt-platform-capabilities-summary" component={ContentVariants.p}>
          {summaryText}
        </Content>
      </StackItem>
      <StackItem>
        <div className="virt-platform-capabilities-grid">
          {items.map((capability) => (
            <CapabilityCard
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              isGlobalAutopilotEnabled={isGlobalAutopilotEnabled}
              key={capability.id}
              onAutopilotChange={setAutopilotEnabled}
            />
          ))}
        </div>
      </StackItem>
      <StackItem>
        <Content component={ContentVariants.small}>
          {t(
            'Installed capabilities stay on the cluster. Turning off autopilot does not remove operators.',
          )}
        </Content>
      </StackItem>
    </Stack>
  );
};

export default CapabilityInventory;
