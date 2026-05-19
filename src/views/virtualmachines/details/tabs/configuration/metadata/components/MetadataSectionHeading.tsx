import React, { FC, ReactNode } from 'react';

import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Badge, Content, Flex, Stack, StackItem, Title, Tooltip } from '@patternfly/react-core';

type MetadataSectionHeadingProps = {
  action?: ReactNode;
  count?: number;
  description: string;
  documentationHref?: string;
  showCountBadge?: boolean;
  systemCreatedCount?: number;
  title: string;
  userCreatedCount?: number;
};

const MetadataSectionHeading: FC<MetadataSectionHeadingProps> = ({
  action,
  count = 0,
  description,
  documentationHref,
  showCountBadge = true,
  systemCreatedCount = 0,
  title,
  userCreatedCount = 0,
}) => {
  const { t } = useKubevirtTranslation();
  const tooltipContent = t('User-created: {{user}}. System-created: {{system}}.', {
    system: systemCreatedCount,
    user: userCreatedCount,
  });

  return (
    <Stack className="kv-metadata-section-heading" hasGutter>
      <StackItem>
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="kv-metadata-section-heading__title-row"
          flexWrap={{ default: 'wrap' }}
          gap={{ default: 'gapSm' }}
        >
          <Title className="kv-metadata-section-heading__title" headingLevel="h3">
            {title}
          </Title>
          {showCountBadge && (
            <Tooltip content={tooltipContent} position="top">
              <span className="kv-metadata-section-heading__badge-trigger" tabIndex={0}>
                <Badge className="kv-metadata-section-heading__count" isRead>
                  {count}
                </Badge>
              </span>
            </Tooltip>
          )}
          <HelpTextIcon
            bodyContent={
              <>
                <Content className="kv-metadata-section-heading__help-body" component="p">
                  {description}
                  {documentationHref && (
                    <>
                      {' '}
                      <ExternalLink href={documentationHref} text={t('More info')} />
                    </>
                  )}
                </Content>
              </>
            }
            buttonAriaLabel={t('Help')}
            hasAutoWidth
            helpIconClassName="kv-metadata-section-heading__help-icon"
          />
        </Flex>
      </StackItem>
      {action && <StackItem className="kv-metadata-section-heading__action">{action}</StackItem>}
    </Stack>
  );
};

export default MetadataSectionHeading;
