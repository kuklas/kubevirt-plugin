import React, { FC } from 'react';

import {
  CloudIcon,
  ClusterIcon,
  CogIcon,
  CubeIcon,
  DatabaseIcon,
  HddIcon,
  MigrationIcon,
  MonitoringIcon,
  NetworkIcon,
  ProcessAutomationIcon,
} from '@patternfly/react-icons';

import { CapabilityId } from '../utils/types';

type CatalogIconComponent = typeof CubeIcon;

const CAPABILITY_ICON_BY_ID: Partial<Record<CapabilityId, CatalogIconComponent>> = {
  'backup-restore': DatabaseIcon,
  'high-availability': ClusterIcon,
  'host-network': NetworkIcon,
  'load-balancing': ProcessAutomationIcon,
  'local-storage': HddIcon,
  'multicluster-engine': CloudIcon,
  'node-feature-discovery': CogIcon,
  numa: CogIcon,
  'sandboxed-containers': CubeIcon,
  'virtualization-dashboards': MonitoringIcon,
  'vm-migration': MigrationIcon,
};

type CapabilityCatalogCardIconProps = {
  capabilityId: CapabilityId;
};

const CapabilityCatalogCardIcon: FC<CapabilityCatalogCardIconProps> = ({ capabilityId }) => {
  const Icon = CAPABILITY_ICON_BY_ID[capabilityId] ?? CubeIcon;

  return (
    <span aria-hidden className="virt-platform-capability-catalog__card-icon">
      <Icon />
    </span>
  );
};

export default CapabilityCatalogCardIcon;
