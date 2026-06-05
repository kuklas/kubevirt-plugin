import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Content, ContentVariants, Stack, StackItem } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import {
  getCapabilityOperatorIssueLinks,
  getIssueLinkActionLabel,
} from '../utils/getCapabilityOperatorIssueLinks';
import { CapabilityInventoryItem } from '../utils/types';

type CapabilityOperatorIssueLinksProps = {
  capability: CapabilityInventoryItem;
  compact?: boolean;
};

const CapabilityOperatorIssueLinks: FC<CapabilityOperatorIssueLinksProps> = ({
  capability,
  compact = false,
}) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const { operatorDetailsMap, operatorItemsMap, operatorResources } =
    useVirtualizationFeaturesContext();

  const issueLinks = useMemo(
    () =>
      getCapabilityOperatorIssueLinks(
        capability.operators,
        capability.installStatus,
        operatorItemsMap,
        operatorResources,
        operatorDetailsMap,
        activeNamespace,
        t,
      ),
    [
      activeNamespace,
      capability.installStatus,
      capability.operators,
      operatorDetailsMap,
      operatorItemsMap,
      operatorResources,
      t,
    ],
  );

  if (issueLinks.length === 0) {
    return null;
  }

  return (
    <Stack className="virt-platform-capability-issue-links" hasGutter>
      {issueLinks.map((link) => (
        <StackItem key={`${capability.id}-${link.resourceKind}-${link.label}`}>
          {!compact && (
            <Content component={ContentVariants.small}>
              {t('Resource triggering this issue:')}
            </Content>
          )}
          <Content component={ContentVariants.small}>
            <span className="virt-platform-capability-issue-links__kind">{link.resourceKind}</span>
            {' — '}
            <SettingsLink isInline to={link.url}>
              {getIssueLinkActionLabel(link, capability.installStatus, t)}
            </SettingsLink>
          </Content>
        </StackItem>
      ))}
    </Stack>
  );
};

export default CapabilityOperatorIssueLinks;
