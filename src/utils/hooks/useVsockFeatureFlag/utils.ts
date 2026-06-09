import { Patch } from '@openshift-console/dynamic-plugin-sdk';

import { ADD_VSOCK_FEATURE_GATE_PATCH } from './constants';

export const isVsockPatch = (p: Patch) =>
  p?.op === ADD_VSOCK_FEATURE_GATE_PATCH.op &&
  p?.path === ADD_VSOCK_FEATURE_GATE_PATCH.path &&
  p?.value === ADD_VSOCK_FEATURE_GATE_PATCH.value;
