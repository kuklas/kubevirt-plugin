import { updateCustomizeInstanceType } from '@kubevirt-utils/store/customizeInstanceType';

export const updateVsockOnCustomizeInstanceType = (enabled: boolean) =>
  Promise.resolve(
    updateCustomizeInstanceType([
      {
        data: enabled,
        path: 'spec.template.spec.domain.devices.autoattachVSOCK',
      },
    ]),
  );
