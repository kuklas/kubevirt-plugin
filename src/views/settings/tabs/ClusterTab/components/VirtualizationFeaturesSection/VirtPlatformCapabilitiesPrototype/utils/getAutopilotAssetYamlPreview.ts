import {
  AUTOPILOT_DISABLED_RESOURCES_ANNOTATION,
  formatDisabledResourceYamlEntry,
} from './autopilotAnnotationConstants';
import { ResolvedAutopilotAsset } from './autopilotAssetTypes';

/** Prototype YAML preview aligned with virt-platform-autopilot render output. */
export const getAutopilotAssetYamlPreview = (asset: ResolvedAutopilotAsset): string => {
  if (asset.status === 'FILTERED') {
    return `apiVersion: hco.kubevirt.io/v1beta1
kind: HyperConverged
metadata:
  name: kubevirt-hyperconverged
  namespace: openshift-cnv
  annotations:
    ${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: |
      ${formatDisabledResourceYamlEntry(asset.component, 'cluster')}`;
  }

  const header = `# Asset: ${asset.asset}
# Path: ${asset.path}
# Component: ${asset.component}
# Status: ${asset.status}`;

  if (asset.status === 'INCLUDED') {
    return `${header}
# Autopilot applies this resource when conditions are met.`;
  }

  if (asset.reason) {
    return `${header}
# Reason: ${asset.reason}${asset.details ? `\n# Details: ${asset.details}` : ''}`;
  }

  return header;
};

export const hasAutopilotAssetYamlPreview = (asset: ResolvedAutopilotAsset): boolean =>
  asset.status === 'FILTERED' || asset.status === 'INCLUDED' || Boolean(asset.reason);
