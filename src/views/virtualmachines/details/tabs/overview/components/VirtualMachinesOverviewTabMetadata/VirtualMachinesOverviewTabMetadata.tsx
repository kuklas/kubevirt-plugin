import React, { FC, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom-v5-compat';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import DescriptionItem from '@kubevirt-utils/components/DescriptionItem/DescriptionItem';
import { VirtualMachineDetailsTab } from '@kubevirt-utils/constants/tabs-constants';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Card,
  CardBody,
  CardTitle,
  DescriptionList,
  Divider,
  Flex,
} from '@patternfly/react-core';

import { createURL } from '../../utils/utils';

type VirtualMachinesOverviewTabMetadataProps = {
  vm: V1VirtualMachine;
};

const VirtualMachinesOverviewTabMetadata: FC<VirtualMachinesOverviewTabMetadataProps> = ({
  vm,
}) => {
  const location = useLocation();
  const { t } = useKubevirtTranslation();

  const labelsCount = useMemo(() => Object.keys(vm?.metadata?.labels ?? {}).length, [vm]);
  const annotationsCount = useMemo(() => Object.keys(vm?.metadata?.annotations ?? {}).length, [vm]);

  const metadataHref = useMemo(
    () =>
      createURL(
        `${VirtualMachineDetailsTab.Configurations}/${VirtualMachineDetailsTab.Metadata}`,
        location?.pathname,
      ),
    [location?.pathname],
  );

  return (
    <div data-test-id="virtual-machine-overview-metadata">
      <Card data-test="overview-metadata-card">
        <CardTitle className="pf-v6-u-text-color-subtle">
          <Flex justifyContent={{ default: 'justifyContentSpaceBetween' }}>
            <Link to={metadataHref}>{t('Labels and Annotations')}</Link>
            <Button
              component={(props) => <Link {...props} to={metadataHref} />}
              isInline
              variant={ButtonVariant.link}
            >
              {t('Manage')}
            </Button>
          </Flex>
        </CardTitle>
        <Divider />
        <CardBody isFilled>
          <DescriptionList isHorizontal>
            <DescriptionItem
              data-test-id="virtual-machine-overview-metadata-labels"
              descriptionData={labelsCount}
              descriptionHeader={t('Labels')}
            />
            <DescriptionItem
              data-test-id="virtual-machine-overview-metadata-annotations"
              descriptionData={annotationsCount}
              descriptionHeader={t('Annotations')}
            />
          </DescriptionList>
        </CardBody>
      </Card>
    </div>
  );
};

export default VirtualMachinesOverviewTabMetadata;
