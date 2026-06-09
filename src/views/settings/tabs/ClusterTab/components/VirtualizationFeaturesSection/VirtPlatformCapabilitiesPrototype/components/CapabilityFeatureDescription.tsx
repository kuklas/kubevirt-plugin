import React, { FC } from 'react';

import { Content, ContentVariants } from '@patternfly/react-core';

import { CapabilityInventoryItem } from '../utils/types';

type CapabilityFeatureDescriptionProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityFeatureDescription: FC<CapabilityFeatureDescriptionProps> = ({ capability }) => (
  <Content
    className="virt-platform-capability-feature-description"
    component={ContentVariants.small}
  >
    {capability.description}
  </Content>
);

export default CapabilityFeatureDescription;
