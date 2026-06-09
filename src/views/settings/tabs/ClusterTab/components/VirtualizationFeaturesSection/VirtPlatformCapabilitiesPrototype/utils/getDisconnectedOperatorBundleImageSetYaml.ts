import { operatorPackageNames } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';

const IMAGE_SET_HEADER = `# Sample oc-mirror image set for recommended OpenShift Virtualization operators.
# Replace catalog tag and registry endpoints for your OpenShift version and environment.
# @see https://docs.redhat.com/en/documentation/openshift_container_platform/4.21/html/disconnected_environments/installing-mirroring-disconnected
apiVersion: mirror.openshift.io/v2alpha1
kind: ImageSetConfiguration
mirror:
  operators:
    - catalog: registry.redhat.io/redhat/redhat-operator-index:v4.18
      packages:
`;

export const DISCONNECTED_OPERATOR_BUNDLE_FILENAME =
  'virt-recommended-operator-bundle-imageset.yaml';

export const getDisconnectedOperatorBundleImageSetYaml = (): string => {
  const bundleOperators = filterBundleOperatorNames(
    operatorPackageNames as VirtualizationFeatureOperators[],
  ).sort();

  const packageLines = bundleOperators.map((operatorName) => `        - name: ${operatorName}`);

  return `${IMAGE_SET_HEADER}${packageLines.join('\n')}\n`;
};
