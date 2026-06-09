import React, { FC } from 'react';

import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Checkbox,
  Content,
  ContentVariants,
  Flex,
  FlexItem,
  Stack,
  StackItem,
  Title,
} from '@patternfly/react-core';
import { DownloadIcon } from '@patternfly/react-icons';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { getDisconnectedCatalogPreflightItems } from '../utils/disconnectedCatalogPreflightItems';
import { useDownloadDisconnectedOperatorBundle } from '../utils/useDownloadDisconnectedOperatorBundle';

const DisconnectedCatalogPreflightChecklist: FC = () => {
  const { t } = useKubevirtTranslation();
  const { disconnectedPreflightChecked, setDisconnectedPreflightItemChecked } =
    useVirtCapabilityDemo();
  const preflightItems = getDisconnectedCatalogPreflightItems(t);
  const downloadOperatorBundle = useDownloadDisconnectedOperatorBundle();

  return (
    <Stack className="virt-platform-disconnected-preflight" hasGutter>
      <StackItem>
        <Title headingLevel="h4">{t('Verify mirrored catalog')}</Title>
        <Content component={ContentVariants.p}>
          {t(
            'Complete these steps before installing recommended operators in a disconnected cluster.',
          )}{' '}
          <ExternalLink
            href={documentationURL.DISCONNECTED_OPERATOR_MIRRORING}
            text={t('Learn more')}
          />
        </Content>
      </StackItem>
      <StackItem>
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapMd' }} wrap="wrap">
          <FlexItem>
            <Button
              icon={<DownloadIcon />}
              onClick={downloadOperatorBundle}
              variant={ButtonVariant.secondary}
            >
              {t('Download operator bundle')}
            </Button>
          </FlexItem>
          <FlexItem>
            <Content component={ContentVariants.small}>
              {t(
                'Downloads a sample oc-mirror image set for recommended virtualization operators. Use it on a connected bastion before mirroring to your private registry.',
              )}
            </Content>
          </FlexItem>
        </Flex>
      </StackItem>
      <StackItem>
        <Stack hasGutter>
          {preflightItems.map((item) => (
            <StackItem key={item.id}>
              <Checkbox
                onChange={(_event, checked) =>
                  setDisconnectedPreflightItemChecked(item.id, checked)
                }
                aria-label={item.label}
                description={item.description}
                id={`virt-platform-disconnected-preflight-${item.id}`}
                isChecked={Boolean(disconnectedPreflightChecked[item.id])}
                label={item.label}
              />
            </StackItem>
          ))}
        </Stack>
      </StackItem>
    </Stack>
  );
};

export default DisconnectedCatalogPreflightChecklist;
