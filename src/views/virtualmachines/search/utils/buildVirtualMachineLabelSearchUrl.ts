import { VirtualMachineModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { getResourceUrl } from '@kubevirt-utils/resources/shared';
import {
  CLUSTER_LIST_FILTER_PARAM,
  PROJECT_LIST_FILTER_PARAM,
} from '@kubevirt-utils/utils/constants';
import { isAllNamespaces } from '@kubevirt-utils/utils/utils';
import { getACMVMSearchURL } from '@multicluster/urls';
import { VirtualMachineRowFilterType } from '@virtualmachines/utils';

type BuildVirtualMachineLabelSearchUrlArgs = {
  cluster?: string;
  labelKey: string;
  labelValue: string;
  namespace: string;
};

/**
 * VM list search URL with label (and optional project/cluster) query params
 * for useFiltersFromURL / VirtualMachinesList.
 */
export const buildVirtualMachineLabelSearchUrl = ({
  cluster,
  labelKey,
  labelValue,
  namespace,
}: BuildVirtualMachineLabelSearchUrlArgs): string => {
  const base = cluster
    ? getACMVMSearchURL()
    : `${getResourceUrl({ model: VirtualMachineModel })}/search`;

  const params = new URLSearchParams();
  params.set(VirtualMachineRowFilterType.Labels, `${labelKey}=${labelValue}`);

  if (namespace && !isAllNamespaces(namespace)) {
    params.set(PROJECT_LIST_FILTER_PARAM, namespace);
  }

  if (cluster) {
    params.set(CLUSTER_LIST_FILTER_PARAM, cluster);
  }

  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
};
