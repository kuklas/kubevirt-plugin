import React, { FC, useMemo } from 'react';
import classNames from 'classnames';

import { CubeIcon } from '@patternfly/react-icons';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { getOperatorCatalogIconUrl } from '../utils/getOperatorCatalogIconUrl';

type CapabilityOperatorCatalogIconProps = {
  className?: string;
  operatorName: VirtualizationFeatureOperators;
  size?: 'card' | 'drawer';
};

const CapabilityOperatorCatalogIcon: FC<CapabilityOperatorCatalogIconProps> = ({
  className,
  operatorName,
  size = 'card',
}) => {
  const { operatorItemsMap, operatorResources } = useVirtualizationFeaturesContext();
  const iconUrl = useMemo(
    () => getOperatorCatalogIconUrl(operatorName, operatorItemsMap, operatorResources),
    [operatorItemsMap, operatorName, operatorResources],
  );

  const iconClassName = classNames(
    'virt-platform-capability-catalog__card-icon',
    {
      'virt-platform-capability-catalog__card-icon--drawer': size === 'drawer',
    },
    className,
  );

  if (iconUrl) {
    return (
      <span aria-hidden className={iconClassName}>
        <img alt="" className="virt-platform-capability-catalog__card-icon-image" src={iconUrl} />
      </span>
    );
  }

  return (
    <span aria-hidden className={iconClassName}>
      <CubeIcon />
    </span>
  );
};

export default CapabilityOperatorCatalogIcon;
