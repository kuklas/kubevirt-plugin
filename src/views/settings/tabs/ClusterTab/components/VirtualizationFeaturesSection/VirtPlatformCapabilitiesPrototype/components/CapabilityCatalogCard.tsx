import React, { FC, KeyboardEvent, MouseEvent } from 'react';

import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Card, CardBody, Content, ContentVariants, Label, Title } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';

import { getCapabilityCatalogBadge } from '../utils/getCapabilityCatalogBadge';
import { CapabilityInventoryItem } from '../utils/types';

import CapabilityCatalogCardIcon from './CapabilityCatalogCardIcon';

type CapabilityCatalogCardProps = {
  capability: CapabilityInventoryItem;
  onSelect: (capability: CapabilityInventoryItem) => void;
};

const CapabilityCatalogCard: FC<CapabilityCatalogCardProps> = ({ capability, onSelect }) => {
  const { t } = useKubevirtTranslation();
  const badge = getCapabilityCatalogBadge(capability, t);

  const handleActivate = () => onSelect(capability);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleActivate();
    }
  };

  const stopLinkPropagation = (event: MouseEvent) => {
    event.stopPropagation();
  };

  return (
    <Card
      className="virt-platform-capability-catalog__card"
      isCompact
      isFullHeight
      isSelectable
      onClick={handleActivate}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      variant="secondary"
    >
      <CardBody className="virt-platform-capability-catalog__card-body">
        <div className="virt-platform-capability-catalog__card-header">
          <CapabilityCatalogCardIcon capabilityId={capability.id} />
          <Label className="virt-platform-capability-catalog__card-badge" color={badge.color}>
            {badge.text}
          </Label>
        </div>
        <Title className="virt-platform-capability-catalog__card-title" headingLevel="h3">
          {capability.title}
        </Title>
        <Content
          className="virt-platform-capability-catalog__card-description"
          component={ContentVariants.small}
        >
          {capability.description}
        </Content>
        <div
          className="virt-platform-capability-catalog__card-footer"
          onClick={stopLinkPropagation}
        >
          <SettingsLink forceExternal isInline showExternalIcon to={documentationURL.OPERATIONS}>
            {t('Learn more')}
          </SettingsLink>
        </div>
      </CardBody>
    </Card>
  );
};

export default CapabilityCatalogCard;
