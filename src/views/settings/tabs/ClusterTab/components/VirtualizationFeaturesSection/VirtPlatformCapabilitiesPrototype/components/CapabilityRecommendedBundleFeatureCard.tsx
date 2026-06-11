import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Card,
  CardBody,
  Content,
  ContentVariants,
  Flex,
  Label,
  Title,
} from '@patternfly/react-core';

import { BundleFeatureSummary } from '../utils/getBundleFeatureSummaries';
import { getRecommendedBundleFeatureBadge } from '../utils/getRecommendedBundleFeatureBadge';

import CapabilityCatalogCardIcon from './CapabilityCatalogCardIcon';
import CapabilityRecommendedBundleFeatureHelpIcon from './CapabilityRecommendedBundleFeatureHelpIcon';

type CapabilityRecommendedBundleFeatureCardProps = {
  featureSummary: BundleFeatureSummary;
};

const CapabilityRecommendedBundleFeatureCard: FC<CapabilityRecommendedBundleFeatureCardProps> = ({
  featureSummary,
}) => {
  const { t } = useKubevirtTranslation();
  const { capability } = featureSummary;
  const badge = getRecommendedBundleFeatureBadge(capability, t);

  return (
    <Card
      className="virt-platform-bundle-install-choice__recommended-feature-card"
      data-test={`virt-platform-recommended-feature-${capability.id}`}
      isCompact
      isFullHeight
      variant="secondary"
    >
      <CardBody className="virt-platform-bundle-install-choice__recommended-feature-body">
        <Flex
          alignItems={{ default: 'alignItemsFlexStart' }}
          className="virt-platform-bundle-install-choice__recommended-feature-header"
          justifyContent={{ default: 'justifyContentSpaceBetween' }}
        >
          <CapabilityCatalogCardIcon capabilityId={capability.id} />
          <Flex
            alignItems={{ default: 'alignItemsCenter' }}
            className="virt-platform-bundle-install-choice__recommended-feature-meta"
            gap={{ default: 'gapSm' }}
          >
            <Label
              className="virt-platform-bundle-install-choice__recommended-feature-badge"
              color={badge.color}
              isCompact
            >
              {badge.text}
            </Label>
            <CapabilityRecommendedBundleFeatureHelpIcon featureSummary={featureSummary} />
          </Flex>
        </Flex>
        <Title
          className="virt-platform-bundle-install-choice__recommended-feature-title"
          headingLevel="h4"
          size="md"
        >
          {capability.title}
        </Title>
        <Content
          className="virt-platform-bundle-install-choice__recommended-feature-description"
          component={ContentVariants.small}
        >
          {capability.description}
        </Content>
      </CardBody>
    </Card>
  );
};

export default CapabilityRecommendedBundleFeatureCard;
