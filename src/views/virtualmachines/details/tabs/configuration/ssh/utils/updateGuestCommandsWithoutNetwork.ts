import { VirtualMachineModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { getCluster } from '@multicluster/helpers/selectors';
import { kubevirtK8sPatch } from '@multicluster/k8sRequests';

export const updateGuestCommandsWithoutNetwork = (vm: V1VirtualMachine, enabled: boolean) =>
  kubevirtK8sPatch({
    cluster: getCluster(vm),
    data: [
      {
        op: 'replace',
        path: '/spec/template/spec/domain/devices/autoattachVSOCK',
        value: enabled,
      },
    ],
    model: VirtualMachineModel,
    resource: vm,
  });
