/** HCO annotation for root exclusion (virt-platform-autopilot /debug/exclusions). */
export const AUTOPILOT_DISABLED_RESOURCES_ANNOTATION = 'platform.kubevirt.io/disabled-resources';

export const formatDisabledResourceYamlEntry = (kind: string, name: string): string =>
  `- kind: ${kind}\n  name: ${name}`;

/** Prototype legacy key — prefer disabled-resources on HyperConverged in product. */
export const AUTOPILOT_OPT_OUT_ANNOTATION = 'autopilot.openshift-cnv.io~1opt-out';

export const AUTOPILOT_OPT_OUT_ANNOTATION_VALUE = 'true';
