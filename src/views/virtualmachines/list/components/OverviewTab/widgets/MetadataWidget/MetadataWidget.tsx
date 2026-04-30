import React, { FC, useMemo } from 'react';

import DescriptionItem from '@kubevirt-utils/components/DescriptionItem/DescriptionItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Card, CardBody, CardTitle, DescriptionList, Divider, Flex } from '@patternfly/react-core';

import { OverviewSectionData } from '../../types';
import OverviewSection from '../OverviewSection/OverviewSection';
import OverviewSectionRow from '../OverviewSection/OverviewSectionRow';

const MetadataWidget: FC<OverviewSectionData> = ({ title, vms }) => {
  const { t } = useKubevirtTranslation();

  const { annotationsKeysCount, labelsKeysCount, vmsWithAnnotationsCount, vmsWithLabelsCount } =
    useMemo(() => {
      const labelKeys = new Set<string>();
      const annotationKeys = new Set<string>();
      let withLabels = 0;
      let withAnnotations = 0;

      vms?.forEach((vm) => {
        const labels = vm?.metadata?.labels ?? {};
        const annotations = vm?.metadata?.annotations ?? {};
        const lKeys = Object.keys(labels);
        const aKeys = Object.keys(annotations);

        if (lKeys.length) {
          withLabels += 1;
          lKeys.forEach((k) => labelKeys.add(k));
        }
        if (aKeys.length) {
          withAnnotations += 1;
          aKeys.forEach((k) => annotationKeys.add(k));
        }
      });

      return {
        annotationsKeysCount: annotationKeys.size,
        labelsKeysCount: labelKeys.size,
        vmsWithAnnotationsCount: withAnnotations,
        vmsWithLabelsCount: withLabels,
      };
    }, [vms]);

  return (
    <OverviewSection dataTestId="metadata-widget" title={title}>
      <OverviewSectionRow>
        <Card data-test="overview-metadata-widget-card">
          <CardTitle className="pf-v6-u-text-color-subtle">
            <Flex justifyContent={{ default: 'justifyContentSpaceBetween' }}>
              <span>{title ?? t('Labels and Annotations')}</span>
            </Flex>
          </CardTitle>
          <Divider />
          <CardBody isFilled>
            <DescriptionList isHorizontal>
              <DescriptionItem
                descriptionData={vmsWithLabelsCount}
                descriptionHeader={t('VMs with labels')}
              />
              <DescriptionItem
                descriptionData={vmsWithAnnotationsCount}
                descriptionHeader={t('VMs with annotations')}
              />
              <DescriptionItem
                descriptionData={labelsKeysCount}
                descriptionHeader={t('Unique label keys')}
              />
              <DescriptionItem
                descriptionData={annotationsKeysCount}
                descriptionHeader={t('Unique annotation keys')}
              />
            </DescriptionList>
          </CardBody>
        </Card>
      </OverviewSectionRow>
    </OverviewSection>
  );
};

export default MetadataWidget;
