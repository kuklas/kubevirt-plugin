import React, { FC } from 'react';

import { Content, ContentVariants, Flex, FlexItem, Label } from '@patternfly/react-core';

import { InventoryOverviewNavigationItem } from '../../utils/inventoryNavigation';

import CapabilityInventoryOverviewAttentionList from './CapabilityInventoryOverviewAttentionList';

type CapabilityInventoryOverviewMetricProps = {
  attentionItems?: InventoryOverviewNavigationItem[];
  className?: string;
  'data-test'?: string;
  healthyMessage?: string;
  metric: string;
  onSelectAttentionItem?: (item: InventoryOverviewNavigationItem) => void;
  statusLabel: string;
  title: string;
  variant: 'success' | 'warning';
};

const CapabilityInventoryOverviewMetric: FC<CapabilityInventoryOverviewMetricProps> = ({
  attentionItems = [],
  className,
  'data-test': dataTest,
  healthyMessage,
  metric,
  onSelectAttentionItem,
  statusLabel,
  title,
  variant,
}) => (
  <Flex
    className={[
      className,
      'virt-platform-inventory-overview__metric',
      `virt-platform-inventory-overview__metric--${variant}`,
    ]
      .filter(Boolean)
      .join(' ')}
    alignItems={{ default: 'alignItemsFlexStart' }}
    data-test={dataTest}
    direction={{ default: 'column' }}
    gap={{ default: 'gapSm' }}
  >
    <FlexItem className="virt-platform-inventory-overview__metric-title">{title}</FlexItem>
    <FlexItem className="virt-platform-inventory-overview__metric-value">{metric}</FlexItem>
    <FlexItem>
      <Label color={variant === 'success' ? 'green' : 'orange'} isCompact>
        {statusLabel}
      </Label>
    </FlexItem>
    {attentionItems.length > 0 && onSelectAttentionItem ? (
      <FlexItem className="virt-platform-inventory-overview__metric-attention">
        <CapabilityInventoryOverviewAttentionList
          items={attentionItems}
          onSelectItem={onSelectAttentionItem}
        />
      </FlexItem>
    ) : (
      healthyMessage && (
        <FlexItem>
          <Content
            className="virt-platform-inventory-overview__metric-healthy-message"
            component={ContentVariants.small}
          >
            {healthyMessage}
          </Content>
        </FlexItem>
      )
    )}
  </Flex>
);

export default CapabilityInventoryOverviewMetric;
