import React, { FC, useEffect, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Alert, AlertActionCloseButton, AlertVariant } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { BundleFeatureSummary } from '../utils/getBundleFeatureSummaries';
import { CapabilityInventoryItem } from '../utils/types';

export type BundleInstallFeedbackPhase = 'idle' | 'installing' | 'success';

type CapabilityBundleInstallFeedbackProps = {
  featureSummaries: BundleFeatureSummary[];
  items: CapabilityInventoryItem[];
  onPhaseChange?: (phase: BundleInstallFeedbackPhase) => void;
  phase: BundleInstallFeedbackPhase;
};

const CapabilityBundleInstallFeedback: FC<CapabilityBundleInstallFeedbackProps> = ({
  featureSummaries,
  items,
  onPhaseChange,
  phase,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const [isDismissed, setIsDismissed] = useState(false);

  const bundleCapabilityIds = useMemo(
    () => new Set(featureSummaries.map((summary) => summary.capability.id)),
    [featureSummaries],
  );

  const bundleItems = useMemo(
    () => items.filter((item) => bundleCapabilityIds.has(item.id)),
    [bundleCapabilityIds, items],
  );

  useEffect(() => {
    setIsDismissed(false);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'installing') {
      return;
    }

    const allHealthy =
      bundleItems.length > 0 && bundleItems.every((item) => item.installStatus === 'healthy');

    if (allHealthy) {
      onPhaseChange?.('success');
    }
  }, [bundleItems, onPhaseChange, phase]);

  if (phase === 'idle' || isDismissed) {
    return null;
  }

  if (phase === 'installing') {
    return (
      <Alert
        className="virt-platform-bundle-install-choice__install-feedback"
        isInline
        title={isLiveScenario ? t('Creating operator subscriptions') : t('Installing operators')}
        variant={AlertVariant.info}
      >
        {isLiveScenario
          ? t(
              'OpenShift is creating subscriptions for the selected operators. Track progress in Installed Operators.',
            )
          : t(
              'Operator subscriptions are being created. This demo updates feature status while installation is in progress.',
            )}
      </Alert>
    );
  }

  return (
    <Alert
      actionClose={<AlertActionCloseButton onClose={() => setIsDismissed(true)} />}
      className="virt-platform-bundle-install-choice__install-feedback"
      isInline
      title={t('Installation started')}
      variant={AlertVariant.success}
    >
      {isLiveScenario
        ? t(
            'Selected operators are being installed. Review their status in Installed Operators or switch to the Operator bundle layout.',
          )
        : t(
            'Installation finished in this demo. Switch to the Operator bundle layout to review installed features and operators.',
          )}
    </Alert>
  );
};

export default CapabilityBundleInstallFeedback;
