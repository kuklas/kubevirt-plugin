import React, { FC, ReactNode } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Card, CardBody, Grid, GridItem } from '@patternfly/react-core';
import { CheckCircleIcon, ExclamationTriangleIcon, TimesCircleIcon } from '@patternfly/react-icons';

import { DiagnosticSeverityFilter } from '../utils/diagnosticConditionSeverity';

type VirtualMachineDiagnosticSummaryCardsProps = {
  counts: { critical: number; healthy: number; total: number; warning: number };
  onSelect?: (filter: DiagnosticSeverityFilter) => void;
  selectedFilter?: DiagnosticSeverityFilter;
};

const VirtualMachineDiagnosticSummaryCards: FC<VirtualMachineDiagnosticSummaryCardsProps> = ({
  counts,
  onSelect,
  selectedFilter,
}) => {
  const { t } = useKubevirtTranslation();

  // Left to right: problems first (critical, warnings), then lower-attention overview (healthy, all).
  const cards: {
    filter: DiagnosticSeverityFilter;
    icon: ReactNode;
    label: string;
    lowEmphasis?: boolean;
    modifier: string;
    value: number;
  }[] = [
    {
      filter: 'critical',
      icon: <TimesCircleIcon />,
      label: t('Critical'),
      modifier: 'critical',
      value: counts.critical,
    },
    {
      filter: 'warning',
      icon: <ExclamationTriangleIcon />,
      label: t('Warnings'),
      modifier: 'warning',
      value: counts.warning,
    },
    {
      filter: 'healthy',
      icon: <CheckCircleIcon />,
      label: t('Healthy'),
      lowEmphasis: true,
      modifier: 'healthy',
      value: counts.healthy,
    },
    {
      filter: 'all',
      icon: <span className="VirtualMachineDiagnosticTab--summary-dot" />,
      label: t('All statuses'),
      lowEmphasis: true,
      modifier: 'all',
      value: counts.total,
    },
  ];

  return (
    <Grid className="VirtualMachineDiagnosticTab--summary-grid" hasGutter>
      {cards.map(({ filter, icon, label, lowEmphasis, modifier, value }) => (
        <GridItem key={filter} lg={3} md={6} span={12}>
          <Card
            className={`VirtualMachineDiagnosticTab--summary-card VirtualMachineDiagnosticTab--summary-card--${modifier}${
              lowEmphasis ? ' VirtualMachineDiagnosticTab--summary-card--low-emphasis' : ''
            }${
              selectedFilter === filter
                ? ' VirtualMachineDiagnosticTab--summary-card--selected'
                : ''
            }`}
            data-test={`diagnostic-summary-${filter}`}
            isClickable={Boolean(onSelect)}
            isCompact
            isSelectable={Boolean(onSelect)}
            isSelected={selectedFilter === filter}
            onClick={onSelect ? () => onSelect(filter) : undefined}
          >
            <CardBody>
              <div className="VirtualMachineDiagnosticTab--summary-card__inner">
                <div className="VirtualMachineDiagnosticTab--summary-card__header">
                  <div className="VirtualMachineDiagnosticTab--summary-card__icon">{icon}</div>
                  <div className="VirtualMachineDiagnosticTab--summary-card__label">{label}</div>
                </div>
                <div
                  className="VirtualMachineDiagnosticTab--summary-card__value"
                  data-test={`diagnostic-summary-${filter}-count`}
                >
                  {value}
                </div>
              </div>
            </CardBody>
          </Card>
        </GridItem>
      ))}
    </Grid>
  );
};

export default VirtualMachineDiagnosticSummaryCards;
