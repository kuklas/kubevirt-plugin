import React, { FC, useEffect, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, ExpandableSection, Flex, Label } from '@patternfly/react-core';

import { InventoryOverviewNavigationItem } from '../../utils/inventoryNavigation';
import { CapabilityInventoryItem } from '../../utils/types';
import { useInventoryOverviewData } from '../../utils/useInventoryOverviewData';

import CapabilityInventoryOverviewMetric from './CapabilityInventoryOverviewMetric';

type CapabilityInventoryOverviewProps = {
  items: CapabilityInventoryItem[];
  onExpandAllAttention: (items: InventoryOverviewNavigationItem[]) => void;
  onNavigate: (item: InventoryOverviewNavigationItem) => void;
};

const CapabilityInventoryOverview: FC<CapabilityInventoryOverviewProps> = ({
  items,
  onExpandAllAttention,
  onNavigate,
}) => {
  const { t } = useKubevirtTranslation();
  const {
    allAttentionItems,
    configurationHealthy,
    configurationNavigationItems,
    configurationOverview,
    needsAttention,
    needsAttentionCount,
    operatorHealthy,
    operatorNavigationItems,
    operatorOverview,
  } = useInventoryOverviewData(items);

  const [isExpanded, setIsExpanded] = useState(needsAttention);

  useEffect(() => {
    if (needsAttention) {
      setIsExpanded(true);
    }
  }, [needsAttention]);

  if (operatorOverview.totalCount === 0 && configurationOverview.totalCount === 0) {
    return null;
  }

  const operatorMetric = t('{{installed}}/{{total}}', {
    installed: operatorOverview.healthyCount,
    total: operatorOverview.totalCount,
  });
  const configurationMetric =
    configurationOverview.totalCount === 0
      ? t('—')
      : t('{{applied}}/{{total}}', {
          applied: configurationOverview.appliedCount,
          total: configurationOverview.totalCount,
        });

  const expandInTable = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    onExpandAllAttention(allAttentionItems);
  };

  const collapsedSummary = needsAttention ? (
    <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} wrap="wrap">
      <Label color="orange" isCompact>
        {needsAttentionCount === 1
          ? t('1 item needs attention')
          : t('{{count}} items need attention', { count: needsAttentionCount })}
      </Label>
      <Button onClick={expandInTable} variant={ButtonVariant.link}>
        {t('Expand in table')}
      </Button>
    </Flex>
  ) : (
    <Label color="green" isCompact>
      {t('All up to date')}
    </Label>
  );

  return (
    <div className="virt-platform-inventory-overview">
      <ExpandableSection
        className={[
          'virt-platform-inventory-overview__card',
          needsAttention && 'virt-platform-inventory-overview__card--needs-attention',
        ]
          .filter(Boolean)
          .join(' ')}
        data-test="virt-platform-inventory-overview"
        id="virt-platform-inventory-overview"
        isExpanded={isExpanded}
        onToggle={(_event, expanded) => setIsExpanded(expanded)}
        toggleContent={collapsedSummary}
        toggleText={t('Overview')}
      >
        {needsAttention && (
          <div className="virt-platform-inventory-overview__actions">
            <Button onClick={expandInTable} variant={ButtonVariant.primary}>
              {t('Expand rows that need attention')}
            </Button>
          </div>
        )}
        <div className="virt-platform-inventory-overview__sections">
          {operatorOverview.totalCount > 0 && (
            <CapabilityInventoryOverviewMetric
              attentionItems={operatorNavigationItems}
              className="virt-platform-inventory-overview__section"
              data-test="virt-platform-operator-status-overview"
              healthyMessage={t('All operators for these features are installed.')}
              metric={operatorMetric}
              onSelectAttentionItem={onNavigate}
              statusLabel={operatorHealthy ? t('Installed') : t('Needs attention')}
              title={t('Operator status')}
              variant={operatorHealthy ? 'success' : 'warning'}
            />
          )}
          <CapabilityInventoryOverviewMetric
            attentionItems={configurationNavigationItems}
            className="virt-platform-inventory-overview__section"
            data-test="virt-platform-recommended-configuration-overview"
            healthyMessage={t('Recommended configuration is applied for all settings.')}
            metric={configurationMetric}
            onSelectAttentionItem={onNavigate}
            statusLabel={configurationHealthy ? t('Applied') : t('Out of sync')}
            title={t('Recommended configuration')}
            variant={configurationHealthy ? 'success' : 'warning'}
          />
        </div>
      </ExpandableSection>
    </div>
  );
};

export default CapabilityInventoryOverview;
