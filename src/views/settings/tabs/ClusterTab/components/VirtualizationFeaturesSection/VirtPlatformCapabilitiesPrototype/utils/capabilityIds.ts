/**
 * Platform capability inventory — aligned with the Assisted Installer
 * Virtualization Operator bundle on console.redhat.com (OCP 4.14+).
 * @see https://docs.redhat.com/en/documentation/assisted_installer_for_openshift_container_platform/2026/html/installing_openshift_container_platform_with_the_assisted_installer/customizing-with-bundles-and-operators
 */
export const PLATFORM_CAPABILITY_IDS = [
  'vm-migration',
  'sandboxed-containers',
  'virtualization-dashboards',
  'host-network',
  'load-balancing',
  'high-availability',
  'multicluster-engine',
  'local-storage',
  'numa',
  'node-feature-discovery',
  'backup-restore',
] as const;

export type CapabilityId = (typeof PLATFORM_CAPABILITY_IDS)[number];
