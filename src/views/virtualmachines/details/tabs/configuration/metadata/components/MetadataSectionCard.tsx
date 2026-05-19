import React, { FC, ReactNode } from 'react';

import { Card, CardBody, CardHeader } from '@patternfly/react-core';

type MetadataSectionCardProps = {
  bodyClassName?: string;
  children: ReactNode;
  heading: ReactNode;
};

const MetadataSectionCard: FC<MetadataSectionCardProps> = ({
  bodyClassName,
  children,
  heading,
}) => (
  <Card className="kv-metadata-section-card" data-test-id="kv-metadata-section-card">
    <CardHeader className="kv-metadata-section-card__header">{heading}</CardHeader>
    <CardBody className={bodyClassName}>{children}</CardBody>
  </Card>
);

export default MetadataSectionCard;
