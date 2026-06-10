import React, { FC } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import DescriptionItem from '@kubevirt-utils/components/DescriptionItem/DescriptionItem';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Skeleton } from '@patternfly/react-core';

import VsockPopoverContent from './VsockPopoverContent';
import VsockToggle from './VsockToggle';

type VsockDescriptionItemProps = {
  isFeatureAvailable: boolean;
  isFeatureLoading: boolean;
  onToggle?: (enabled: boolean) => Promise<unknown>;
  vm: V1VirtualMachine;
};

const VsockDescriptionItem: FC<VsockDescriptionItemProps> = ({
  isFeatureAvailable,
  isFeatureLoading,
  onToggle,
  vm,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <DescriptionItem
      descriptionData={
        isFeatureLoading ? (
          <Skeleton height="24px" width="44px" />
        ) : (
          <VsockToggle isFeatureAvailable={isFeatureAvailable} onToggle={onToggle} vm={vm} />
        )
      }
      bodyContent={<VsockPopoverContent />}
      data-test-id="vsock"
      descriptionHeader={<SearchItem id="vsock">{t('Enable VSOCK')}</SearchItem>}
      isPopover
      olsObj={vm}
    />
  );
};

export default VsockDescriptionItem;
