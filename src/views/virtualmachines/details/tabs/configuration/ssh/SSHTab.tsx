import React, { FC } from 'react';

import LinuxLabel from '@kubevirt-utils/components/Labels/LinuxLabel';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import SidebarEditor from '@kubevirt-utils/components/SidebarEditor/SidebarEditor';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import useVsockFeatureFlag from '@kubevirt-utils/hooks/useVsockFeatureFlag/useVsockFeatureFlag';
import { PATHS_TO_HIGHLIGHT } from '@kubevirt-utils/resources/vm/utils/constants';
import { DescriptionList, Grid, GridItem, PageSection, Stack, Title } from '@patternfly/react-core';

import { onSubmitYAML } from '../details/utils/utils';
import { ConfigurationInnerTabProps } from '../utils/types';

import SSHConnectFields from './components/SSHConnectFields';
import SSHTabAuthorizedSSHKey from './components/SSHTabAuthorizedSSHKey';
import SSHTabGuestCommandsSection from './components/SSHTabGuestCommandsSection';

import './virt-ssh-tab.scss';

const SSHTab: FC<ConfigurationInnerTabProps> = ({ vm }) => {
  const { t } = useKubevirtTranslation();
  const { featureEnabled: vsockEnabled, loading: vsockLoading } = useVsockFeatureFlag();

  return (
    <SidebarEditor
      onResourceUpdate={onSubmitYAML}
      pathsToHighlight={PATHS_TO_HIGHLIGHT.SCRIPTS_TAB}
      resource={vm}
    >
      <PageSection>
        <Title headingLevel="h2">
          <SearchItem id="ssh">
            {t('SSH settings')} <LinuxLabel />
          </SearchItem>
        </Title>
        <Grid className="virt-ssh-tab" span={6}>
          <GridItem>
            <Stack hasGutter>
              <SSHConnectFields vm={vm} />
              <DescriptionList>
                <SSHTabAuthorizedSSHKey vm={vm} />
              </DescriptionList>
              {!vsockLoading && vsockEnabled && <SSHTabGuestCommandsSection vm={vm} />}
            </Stack>
          </GridItem>
        </Grid>
      </PageSection>
    </SidebarEditor>
  );
};

export default SSHTab;
