import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { isVMGuestAgentConnected } from '@kubevirt-utils/resources/vmi/utils/guest-agent';
import { isRunning } from '@virtualmachines/utils';

import { isGuestCommandsWithoutNetworkEnabled } from './isGuestCommandsWithoutNetworkEnabled';

export type GuestCommandAvailability =
  | 'available'
  | 'guest-agent-required'
  | 'vm-not-running'
  | 'vsock-not-enabled';

export const getGuestCommandAvailability = (vm: V1VirtualMachine): GuestCommandAvailability => {
  if (!isGuestCommandsWithoutNetworkEnabled(vm)) {
    return 'vsock-not-enabled';
  }

  if (!isRunning(vm)) {
    return 'vm-not-running';
  }

  if (!isVMGuestAgentConnected(vm)) {
    return 'guest-agent-required';
  }

  return 'available';
};
