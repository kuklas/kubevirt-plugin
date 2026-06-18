/** Prototype demo assets shown as drifted when managed and included. */
export const MANAGED_OBJECT_DRIFT_DEMO_ASSETS = new Set(['descheduler-loadaware', 'numa-topology']);

/** Pre-align drift demo assets so configuration shows plain Recommended. */
export const DRIFT_DEMO_PREALIGNED_MANAGED_ASSETS_BY_ID = {
  'load-balancing': { 'descheduler-loadaware': true },
  numa: { 'numa-topology': true },
} as const;
