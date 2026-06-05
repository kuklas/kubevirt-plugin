import React, { FC } from 'react';

import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, List, ListItem, Stack, StackItem } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';

import {
  formatRecommendedInstallationOperatorGroup,
  RecommendedInstallationOperatorGroup,
} from '../utils/formatRecommendedInstallationOperatorGroup';

type RecommendedInstallationHelpContentProps = {
  operatorsByCapability: RecommendedInstallationOperatorGroup[];
};

const RecommendedInstallationHelpContent: FC<RecommendedInstallationHelpContentProps> = ({
  operatorsByCapability,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Stack className="virt-platform-recommended-installation-help" hasGutter>
      <StackItem>
        <List className="virt-platform-recommended-installation-help__list" isPlain>
          <ListItem>
            {t('Enabled CPU virtualization support in BIOS (Intel VT / AMD-V) on all nodes.')}
          </ListItem>
          <ListItem>
            {t(
              'For the Assisted Installer Virtualization bundle: each control plane and worker node requires an additional 1024 MiB of memory and 1 CPU core.',
            )}
          </ListItem>
          <ListItem>
            {t(
              'Plan for approximately 4 additional CPU cores across infrastructure nodes and 2 additional CPU cores on worker nodes that run VMs (plus VM workload).',
            )}
          </ListItem>
          <ListItem>
            {t(
              'Storage requirements vary by storage provider; plan for approximately 10 GiB of storage overhead per node.',
            )}
          </ListItem>
        </List>
      </StackItem>
      <StackItem>
        <Content
          className="virt-platform-recommended-installation-help__section-label"
          component={ContentVariants.small}
        >
          {t('Operators by feature')}
        </Content>
        <List className="virt-platform-recommended-installation-help__list" isPlain>
          {operatorsByCapability.map((group) => (
            <ListItem
              className="virt-platform-recommended-installation-help__feature-line"
              key={group.title}
            >
              {formatRecommendedInstallationOperatorGroup(group)}
            </ListItem>
          ))}
        </List>
      </StackItem>
      <StackItem>
        <SettingsLink forceExternal showExternalIcon to={documentationURL.OPERATIONS}>
          {t('Learn more')}
        </SettingsLink>
      </StackItem>
    </Stack>
  );
};

export default RecommendedInstallationHelpContent;
