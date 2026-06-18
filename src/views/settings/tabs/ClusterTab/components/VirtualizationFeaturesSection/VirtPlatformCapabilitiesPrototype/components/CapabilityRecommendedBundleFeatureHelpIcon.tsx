import React, { FC, useMemo } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { List, ListItem, PopoverPosition, Title } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { BundleFeatureSummary } from '../utils/getBundleFeatureSummaries';
import { getViewDetailsForItemLabel } from '../utils/getInventoryCapabilityTerminology';
import { getOperatorCatalogUrl } from '../utils/getOperatorCatalogUrl';

type CapabilityRecommendedBundleFeatureHelpIconProps = {
  featureSummary: BundleFeatureSummary;
};

const CapabilityRecommendedBundleFeatureHelpIcon: FC<
  CapabilityRecommendedBundleFeatureHelpIconProps
> = ({ featureSummary: { capability, operatorLabels, operatorNames } }) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const [activeNamespace] = useActiveNamespace();
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();

  const operatorLinks = useMemo(
    () =>
      operatorNames.map((operatorName, index) => ({
        label: operatorLabels[index],
        operatorName,
        url: getOperatorCatalogUrl(
          operatorName,
          operatorDetailsMap,
          operatorItemsMap,
          activeNamespace,
        ),
      })),
    [activeNamespace, operatorDetailsMap, operatorItemsMap, operatorLabels, operatorNames],
  );

  const operatorListBullet = (
    <span
      aria-hidden="true"
      className="virt-platform-bundle-install-choice__recommended-feature-popover-bullet"
    />
  );

  const bodyContent = (
    <div className="virt-platform-bundle-install-choice__recommended-feature-popover">
      {operatorLinks.length > 0 && (
        <>
          <Title
            className="virt-platform-bundle-install-choice__recommended-feature-popover-heading"
            headingLevel="h5"
            size="md"
          >
            {t('Operators included')}
          </Title>
          <List
            className="virt-platform-bundle-install-choice__recommended-feature-popover-list"
            isPlain
          >
            {operatorLinks.map(({ label, operatorName, url }) => (
              <ListItem icon={operatorListBullet} key={operatorName}>
                <SettingsLink forceExternal isInline showExternalIcon to={url}>
                  {label}
                </SettingsLink>
              </ListItem>
            ))}
          </List>
        </>
      )}
    </div>
  );

  return (
    <HelpTextIcon
      bodyContent={bodyContent}
      buttonAriaLabel={getViewDetailsForItemLabel(layoutVariantId, t, capability.title)}
      hasAutoWidth
      helpIconClassName="virt-platform-bundle-install-choice__recommended-feature-help"
      position={PopoverPosition.right}
    />
  );
};

export default CapabilityRecommendedBundleFeatureHelpIcon;
