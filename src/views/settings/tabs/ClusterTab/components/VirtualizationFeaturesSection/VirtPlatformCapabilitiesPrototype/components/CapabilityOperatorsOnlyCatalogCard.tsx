import React, { FC, KeyboardEvent } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Card, CardBody, Content, ContentVariants, Title } from '@patternfly/react-core';

import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import { getOperatorHelpDescription } from '../utils/getOperatorHelpDescription';

import CapabilityOperatorCatalogCardInstallStatus from './CapabilityOperatorCatalogCardInstallStatus';
import CapabilityOperatorCatalogCardLifecycleStatus from './CapabilityOperatorCatalogCardLifecycleStatus';
import CapabilityOperatorCatalogIcon from './CapabilityOperatorCatalogIcon';

type CapabilityOperatorsOnlyCatalogCardProps = {
  entry: CapabilityOperatorCatalogEntry;
  onSelect: (entry: CapabilityOperatorCatalogEntry) => void;
};

const CapabilityOperatorsOnlyCatalogCard: FC<CapabilityOperatorsOnlyCatalogCardProps> = ({
  entry,
  onSelect,
}) => {
  const { t } = useKubevirtTranslation();
  const { capability, operatorRow } = entry;
  const description = getOperatorHelpDescription(operatorRow.operatorName, t);

  const handleActivate = () => onSelect(entry);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleActivate();
    }
  };

  return (
    <Card
      className="virt-platform-capability-catalog__card"
      data-test={`virt-platform-catalog-operator-${operatorRow.operatorName}`}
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
          <CapabilityOperatorCatalogIcon operatorName={operatorRow.operatorName} />
          <CapabilityOperatorCatalogCardInstallStatus operatorRow={operatorRow} />
        </div>
        <Title className="virt-platform-capability-catalog__card-title" headingLevel="h3">
          {operatorRow.label}
        </Title>
        <Content
          className="virt-platform-capability-catalog__card-vendor"
          component={ContentVariants.small}
        >
          {capability.title}
        </Content>
        <Content
          className="virt-platform-capability-catalog__card-description"
          component={ContentVariants.small}
        >
          {description}
        </Content>
        <CapabilityOperatorCatalogCardLifecycleStatus entry={entry} />
      </CardBody>
    </Card>
  );
};

export default CapabilityOperatorsOnlyCatalogCard;
