import { V1Devices, V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';

type DevicesWithVsock = V1Devices & {
  autoattachVSOCK?: boolean;
  vsock?: unknown;
};

export const isGuestCommandsWithoutNetworkEnabled = (vm: V1VirtualMachine): boolean => {
  const devices = vm?.spec?.template?.spec?.domain?.devices as DevicesWithVsock | undefined;

  if (!devices) {
    return false;
  }

  if (devices.autoattachVSOCK === true) {
    return true;
  }

  return Boolean(devices.vsock);
};
