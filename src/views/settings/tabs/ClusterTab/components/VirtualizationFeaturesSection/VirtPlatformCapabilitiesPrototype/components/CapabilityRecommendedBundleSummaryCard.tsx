import React, { FC, useCallback, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Card, CardBody } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import {
  BundleFeatureSummary,
  getAllRecommendedBundleOperators,
} from '../utils/getBundleFeatureSummaries';
import {
  getMissingRecommendedBundleFeatures,
  getRecommendedBundleInstallButtonLabel,
} from '../utils/getRecommendedBundleInstallButtonLabel';
import { sortRecommendedBundleFeatureSummaries } from '../utils/sortRecommendedBundleFeatureSummaries';
import { CapabilityInventoryItem } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import CapabilityBundleInstallFeedback, {
  BundleInstallFeedbackPhase,
} from './CapabilityBundleInstallFeedback';
import CapabilityRecommendedBundleFeatureCard from './CapabilityRecommendedBundleFeatureCard';
import CapabilityRecommendedBundleToolbar from './CapabilityRecommendedBundleToolbar';

type CapabilityRecommendedBundleSummaryCardProps = {
  featureSummaries: BundleFeatureSummary[];
  items: CapabilityInventoryItem[];
};

const CapabilityRecommendedBundleSummaryCard: FC<CapabilityRecommendedBundleSummaryCardProps> = ({
  featureSummaries,
  items,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { installBundle } = useInstallPlatformBundle();
  const [installPhase, setInstallPhase] = useState<BundleInstallFeedbackPhase>('idle');

  const sortedFeatureSummaries = useMemo(
    () => sortRecommendedBundleFeatureSummaries(featureSummaries),
    [featureSummaries],
  );

  const capabilities = useMemo(
    () => sortedFeatureSummaries.map((summary) => summary.capability),
    [sortedFeatureSummaries],
  );

  const missingFeatures = useMemo(
    () => getMissingRecommendedBundleFeatures(capabilities),
    [capabilities],
  );

  const recommendedOperators = useMemo(
    () => getAllRecommendedBundleOperators(capabilities),
    [capabilities],
  );

  const missingOperators = useMemo(
    () => getAllRecommendedBundleOperators(missingFeatures),
    [missingFeatures],
  );

  const installButtonLabel = useMemo(
    () => getRecommendedBundleInstallButtonLabel(t, capabilities),
    [capabilities, t],
  );

  const handleInstall = useCallback(() => {
    const operatorsToInstall =
      missingFeatures.length > 0 && missingFeatures.length < capabilities.length
        ? missingOperators
        : recommendedOperators;

    installBundle(buildOperatorsToInstall(operatorsToInstall));
    setInstallPhase(isLiveScenario ? 'success' : 'installing');
  }, [
    capabilities.length,
    installBundle,
    isLiveScenario,
    missingFeatures.length,
    missingOperators,
    recommendedOperators,
  ]);

  return (
    <Card
      className="virt-platform-bundle-install-choice__section-card virt-platform-bundle-install-choice__section-card--recommended"
      isPlain
    >
      <CardBody className="virt-platform-bundle-install-choice__section-body">
        <CapabilityRecommendedBundleToolbar
          capabilities={capabilities}
          installButtonLabel={installButtonLabel}
          isInstallDisabled={missingFeatures.length === 0}
          onInstall={handleInstall}
        />
        <CapabilityBundleInstallFeedback
          featureSummaries={featureSummaries}
          items={items}
          onPhaseChange={setInstallPhase}
          phase={installPhase}
        />
        <div className="virt-platform-bundle-install-choice__recommended-grid">
          {sortedFeatureSummaries.map((featureSummary) => (
            <CapabilityRecommendedBundleFeatureCard
              featureSummary={featureSummary}
              key={featureSummary.capability.id}
            />
          ))}
        </div>
      </CardBody>
    </Card>
  );
};

export default CapabilityRecommendedBundleSummaryCard;
