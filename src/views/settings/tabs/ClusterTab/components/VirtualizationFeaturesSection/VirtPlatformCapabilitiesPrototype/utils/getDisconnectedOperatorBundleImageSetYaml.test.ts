import { getDisconnectedOperatorBundleImageSetYaml } from './getDisconnectedOperatorBundleImageSetYaml';

describe('getDisconnectedOperatorBundleImageSetYaml', () => {
  it('includes recommended bundle operators and oc-mirror image set structure', () => {
    const yaml = getDisconnectedOperatorBundleImageSetYaml();

    expect(yaml).toContain('apiVersion: mirror.openshift.io/v2alpha1');
    expect(yaml).toContain('kind: ImageSetConfiguration');
    expect(yaml).toContain('- name: node-healthcheck-operator');
    expect(yaml).toContain('- name: mtv-operator');
    expect(yaml).not.toContain('kubevirt-hyperconverged');
  });
});
