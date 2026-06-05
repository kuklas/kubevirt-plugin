import {
  AUTOPILOT_DISABLED_RESOURCES_ANNOTATION,
  formatDisabledResourceYamlEntry,
} from './autopilotAnnotationConstants';
import { ResolvedAutopilotAsset } from './autopilotAssetTypes';

type AssetConfigSnapshot = {
  after: string;
  before: string;
};

/** Prototype desired-state snapshots for autopilot-managed assets. */
const ASSET_CONFIG_SNAPSHOTS: Record<string, Pick<AssetConfigSnapshot, 'after'>> = {
  'cluster-logging-operator': {
    after: `apiVersion: operators.coreos.com/v1alpha1
kind: Subscription
metadata:
  name: cluster-logging
  namespace: openshift-logging
spec:
  channel: stable
  installPlanApproval: Automatic
  name: cluster-logging
  source: redhat-operators
  sourceNamespace: openshift-marketplace`,
  },
  'cluster-observability-operator': {
    after: `apiVersion: observability.openshift.io/v1alpha1
kind: UIPlugin
metadata:
  name: cluster-observability-plugin
spec:
  enabled: true`,
  },
  'descheduler-loadaware': {
    after: `apiVersion: operator.openshift.io/v1
kind: KubeDescheduler
metadata:
  name: cluster
spec:
  profileCustomizations:
    podLifetime: {}
  profiles:
    - LoadAware`,
  },
  'loki-operator': {
    after: `apiVersion: loki.grafana.com/v1
kind: LokiStack
metadata:
  name: logging-loki
  namespace: openshift-logging
spec:
  size: 1x.small
  storage:
    schemas:
      - version: v13`,
  },
  'metallb-operator': {
    after: `apiVersion: metallb.io/v1beta1
kind: MetalLB
metadata:
  name: metallb
  namespace: metallb-system
spec: {}`,
  },
  'netobserv-operator': {
    after: `apiVersion: flows.netobserv.io/v1beta2
kind: FlowCollector
metadata:
  name: cluster
  namespace: netobserv
spec:
  deploymentModel: Direct`,
  },
  'nmstate-operator': {
    after: `apiVersion: nmstate.io/v1
kind: NMState
metadata:
  name: nmstate
spec: {}`,
  },
  'numa-topology': {
    after: `apiVersion: machineconfiguration.openshift.io/v1
kind: MachineConfig
metadata:
  labels:
    machineconfiguration.openshift.io/role: worker
  name: 50-kubevirt-numa-topology
spec:
  kubelet:
    topologyManagerPolicy: single-numa-node`,
  },
};

const CURATED_BEFORE: Record<string, string> = {
  'cluster-logging-operator': '# No Subscription — logging not configured',
  'cluster-observability-operator': '# No UIPlugin — cluster observability dashboards disabled',
  'descheduler-loadaware': `apiVersion: operator.openshift.io/v1
kind: KubeDescheduler
metadata:
  name: cluster
spec:
  profiles:
    - RemoveDuplicates`,
  'loki-operator': '# No LokiStack — log storage not provisioned',
  'metallb-operator': '# No MetalLB — bare-metal load balancing unavailable',
  'netobserv-operator': '# No FlowCollector — network observability not enabled',
  'nmstate-operator': '# NMState CR absent — host networking not managed',
  'numa-topology': `apiVersion: machineconfiguration.openshift.io/v1
kind: MachineConfig
metadata:
  labels:
    machineconfiguration.openshift.io/role: worker
  name: 50-kubevirt-numa-topology
spec:
  kubelet:
    topologyManagerPolicy: none`,
};

const buildFallbackAfter = (asset: ResolvedAutopilotAsset): string => {
  const curated = ASSET_CONFIG_SNAPSHOTS[asset.asset]?.after;
  if (curated) {
    return curated;
  }

  return `# Autopilot template: ${asset.path}
# Kind: ${asset.component}
# Autopilot applies this manifest when prerequisites are met.
---
apiVersion: autopilot.kubevirt.io/v1
kind: ${asset.component}
metadata:
  name: ${asset.asset}
spec: {}`;
};

const buildOptOutBefore = (asset: ResolvedAutopilotAsset): string => {
  const exclusionName = asset.reason === 'Root exclusion' ? 'cluster' : asset.asset;

  return `apiVersion: hco.kubevirt.io/v1beta1
kind: HyperConverged
metadata:
  name: kubevirt-hyperconverged
  namespace: openshift-cnv
  annotations:
    ${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: |
      ${formatDisabledResourceYamlEntry(asset.component, exclusionName)}`;
};

const buildNotOnClusterBefore = (asset: ResolvedAutopilotAsset): string => {
  const curated = CURATED_BEFORE[asset.asset];
  if (curated) {
    return curated;
  }

  const reasonLine = asset.reason ? `# ${asset.reason}` : '# Conditions not met';
  const detailsLine = asset.details ? `\n# ${asset.details}` : '';

  return `# No ${asset.component} on the cluster today
${reasonLine}${detailsLine}`;
};

const resolveSnapshotBefore = (asset: ResolvedAutopilotAsset): string => {
  if (asset.status === 'FILTERED') {
    return buildOptOutBefore(asset);
  }

  if (asset.status === 'EXCLUDED' || asset.status === 'ERROR') {
    return buildNotOnClusterBefore(asset);
  }

  return CURATED_BEFORE[asset.asset] ?? `# ${asset.component} is managed on the cluster today`;
};

/** Current vs desired configuration for the compare modal. */
export const getAutopilotAssetConfigSnapshot = (
  asset: ResolvedAutopilotAsset,
): AssetConfigSnapshot => ({
  after: buildFallbackAfter(asset),
  before: resolveSnapshotBefore(asset),
});

/** All catalog assets can preview what autopilot would apply. */
export const hasAutopilotAssetConfigPreview = (_asset: ResolvedAutopilotAsset): boolean => true;
