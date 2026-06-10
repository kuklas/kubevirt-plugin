import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, Content, ContentVariants } from '@patternfly/react-core';
import { AngleRightIcon } from '@patternfly/react-icons';

import { InventoryOverviewNavigationItem } from '../../utils/inventoryNavigation';

type CapabilityInventoryOverviewAttentionListProps = {
  items: InventoryOverviewNavigationItem[];
  onSelectItem: (item: InventoryOverviewNavigationItem) => void;
};

const CapabilityInventoryOverviewAttentionList: FC<
  CapabilityInventoryOverviewAttentionListProps
> = ({ items, onSelectItem }) => {
  const { t } = useKubevirtTranslation();

  if (items.length === 0) {
    return null;
  }

  return (
    <ul className="virt-platform-inventory-overview__attention-items">
      {items.map((item) => (
        <li className="virt-platform-inventory-overview__attention-item" key={item.id}>
          <Button
            className="virt-platform-inventory-overview__attention-card"
            onClick={() => onSelectItem(item)}
            variant="plain"
          >
            <span className="virt-platform-inventory-overview__attention-card-content">
              <span className="virt-platform-inventory-overview__attention-card-label">
                {item.label}
              </span>
              {item.description ? (
                <Content
                  className="virt-platform-inventory-overview__attention-card-description"
                  component={ContentVariants.small}
                >
                  {item.description}
                </Content>
              ) : null}
            </span>
            <AngleRightIcon className="virt-platform-inventory-overview__attention-card-icon" />
          </Button>
        </li>
      ))}
      <li className="virt-platform-inventory-overview__attention-hint">
        <Content component={ContentVariants.small}>
          {t('Expands and scrolls to the matching row in the table below.')}
        </Content>
      </li>
    </ul>
  );
};

export default CapabilityInventoryOverviewAttentionList;
