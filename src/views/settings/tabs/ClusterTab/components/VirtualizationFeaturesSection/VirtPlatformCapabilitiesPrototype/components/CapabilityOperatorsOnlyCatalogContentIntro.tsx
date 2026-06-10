import React, { FC } from 'react';

import { Content, ContentVariants, Title } from '@patternfly/react-core';

type CapabilityOperatorsOnlyCatalogContentIntroProps = {
  description?: string;
  title: string;
};

const CapabilityOperatorsOnlyCatalogContentIntro: FC<
  CapabilityOperatorsOnlyCatalogContentIntroProps
> = ({ description, title }) => (
  <div className="virt-platform-capability-catalog__content-intro">
    <Title
      className="virt-platform-capability-catalog__content-intro-title"
      headingLevel="h2"
      size="lg"
    >
      {title}
    </Title>
    {description ? (
      <Content
        className="virt-platform-capability-catalog__content-intro-description"
        component={ContentVariants.p}
      >
        {description}
      </Content>
    ) : null}
  </div>
);

export default CapabilityOperatorsOnlyCatalogContentIntro;
