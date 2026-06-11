import React, {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { OperatorsToInstall } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import {
  DEMO_BUNDLE_INSTALL_DURATION_MS,
  getDemoInstallStatusUpdates,
} from '../utils/demoBundleInstallSimulation';
import {
  DEFAULT_DEMO_SCENARIO_ID,
  DemoScenario,
  DemoScenarioId,
  getDemoScenarioById,
  getDemoScenarios,
} from '../utils/demoScenarios';
import {
  DisconnectedCatalogPreflightItemId,
  isDisconnectedCatalogPreflightComplete,
} from '../utils/disconnectedCatalogPreflightItems';
import {
  DEFAULT_INVENTORY_LAYOUT_VARIANT_ID,
  getInventoryLayoutVariantById,
  getInventoryLayoutVariants,
  InventoryLayoutVariant,
  InventoryLayoutVariantId,
} from '../utils/inventoryLayoutVariants';
import { CapabilityId, CapabilityInstallStatus } from '../utils/types';

const DEMO_SCENARIO_STORAGE_KEY = 'virt-platform-capabilities-demo-scenario-v3';
const INVENTORY_LAYOUT_STORAGE_KEY = 'virt-platform-capabilities-inventory-layout';

const readStoredScenarioId = (validIds: DemoScenarioId[]): DemoScenarioId => {
  const stored = localStorage.getItem(DEMO_SCENARIO_STORAGE_KEY) as DemoScenarioId | null;
  if (stored && validIds.includes(stored)) {
    return stored;
  }
  return DEFAULT_DEMO_SCENARIO_ID;
};

const readStoredLayoutVariantId = (
  validIds: InventoryLayoutVariantId[],
): InventoryLayoutVariantId => {
  const stored = localStorage.getItem(
    INVENTORY_LAYOUT_STORAGE_KEY,
  ) as InventoryLayoutVariantId | null;
  if (stored && validIds.includes(stored)) {
    return stored;
  }
  return DEFAULT_INVENTORY_LAYOUT_VARIANT_ID;
};

type VirtCapabilityDemoContextValue = {
  activeLayoutVariant: InventoryLayoutVariant;
  activeScenario: DemoScenario;
  demoStatusOverrides: Partial<Record<CapabilityId, CapabilityInstallStatus>>;
  disconnectedPreflightChecked: Partial<Record<DisconnectedCatalogPreflightItemId, boolean>>;
  isDisconnectedPreflightComplete: boolean;
  layoutVariantId: InventoryLayoutVariantId;
  layoutVariants: InventoryLayoutVariant[];
  requiresDisconnectedPreflight: boolean;
  scenarioId: DemoScenarioId;
  scenarios: DemoScenario[];
  setDisconnectedPreflightItemChecked: (
    itemId: DisconnectedCatalogPreflightItemId,
    checked: boolean,
  ) => void;
  setLayoutVariantId: (id: InventoryLayoutVariantId) => void;
  setScenarioId: (id: DemoScenarioId) => void;
  simulateDemoBundleInstall: (toInstall: OperatorsToInstall) => void;
};

const VirtCapabilityDemoContext = createContext<null | VirtCapabilityDemoContextValue>(null);

type VirtCapabilityDemoProviderProps = {
  children: ReactNode;
};

export const VirtCapabilityDemoProvider: FC<VirtCapabilityDemoProviderProps> = ({ children }) => {
  const { t } = useKubevirtTranslation();
  const scenarios = useMemo(() => getDemoScenarios(t), [t]);
  const layoutVariants = useMemo(() => getInventoryLayoutVariants(t), [t]);
  const validScenarioIds = useMemo(() => scenarios.map((scenario) => scenario.id), [scenarios]);
  const validLayoutVariantIds = useMemo(
    () => layoutVariants.map((variant) => variant.id),
    [layoutVariants],
  );

  const [scenarioId, setScenarioIdState] = useState<DemoScenarioId>(() =>
    readStoredScenarioId(validScenarioIds),
  );
  const [layoutVariantId, setLayoutVariantIdState] = useState<InventoryLayoutVariantId>(() =>
    readStoredLayoutVariantId(validLayoutVariantIds),
  );
  const [disconnectedPreflightChecked, setDisconnectedPreflightChecked] = useState<
    Partial<Record<DisconnectedCatalogPreflightItemId, boolean>>
  >({});
  const [demoStatusOverrides, setDemoStatusOverrides] = useState<
    Partial<Record<CapabilityId, CapabilityInstallStatus>>
  >({});
  const demoInstallTimeoutRef = React.useRef<null | number>(null);

  const resolvedScenarioId = validScenarioIds.includes(scenarioId)
    ? scenarioId
    : DEFAULT_DEMO_SCENARIO_ID;
  const resolvedLayoutVariantId = validLayoutVariantIds.includes(layoutVariantId)
    ? layoutVariantId
    : DEFAULT_INVENTORY_LAYOUT_VARIANT_ID;

  useEffect(() => {
    if (resolvedScenarioId !== scenarioId) {
      setScenarioIdState(resolvedScenarioId);
    }
  }, [resolvedScenarioId, scenarioId]);

  useEffect(() => {
    if (resolvedLayoutVariantId !== layoutVariantId) {
      setLayoutVariantIdState(resolvedLayoutVariantId);
    }
  }, [layoutVariantId, resolvedLayoutVariantId]);

  const setScenarioId = useCallback(
    (id: DemoScenarioId) => {
      if (!validScenarioIds.includes(id)) {
        return;
      }
      localStorage.setItem(DEMO_SCENARIO_STORAGE_KEY, id);
      setScenarioIdState(id);
    },
    [validScenarioIds],
  );

  const setLayoutVariantId = useCallback(
    (id: InventoryLayoutVariantId) => {
      if (!validLayoutVariantIds.includes(id)) {
        return;
      }
      localStorage.setItem(INVENTORY_LAYOUT_STORAGE_KEY, id);
      setLayoutVariantIdState(id);
    },
    [validLayoutVariantIds],
  );

  const activeScenario = useMemo(
    () => getDemoScenarioById(scenarios, resolvedScenarioId),
    [resolvedScenarioId, scenarios],
  );

  const requiresDisconnectedPreflight =
    resolvedScenarioId !== 'live' && Boolean(activeScenario.requiresDisconnectedPreflight);

  const isDisconnectedPreflightComplete = isDisconnectedCatalogPreflightComplete(
    disconnectedPreflightChecked,
  );

  useEffect(() => {
    if (!requiresDisconnectedPreflight) {
      setDisconnectedPreflightChecked({});
    }
  }, [requiresDisconnectedPreflight]);

  useEffect(() => {
    setDemoStatusOverrides({});
    if (demoInstallTimeoutRef.current !== null) {
      window.clearTimeout(demoInstallTimeoutRef.current);
      demoInstallTimeoutRef.current = null;
    }
  }, [resolvedScenarioId]);

  useEffect(
    () => () => {
      if (demoInstallTimeoutRef.current !== null) {
        window.clearTimeout(demoInstallTimeoutRef.current);
      }
    },
    [],
  );

  const simulateDemoBundleInstall = useCallback(
    (toInstall: OperatorsToInstall) => {
      if (resolvedScenarioId === 'live') {
        return;
      }

      const installingUpdates = getDemoInstallStatusUpdates(toInstall, 'installing', t);

      setDemoStatusOverrides((previousOverrides) => ({
        ...previousOverrides,
        ...installingUpdates,
      }));

      if (demoInstallTimeoutRef.current !== null) {
        window.clearTimeout(demoInstallTimeoutRef.current);
      }

      demoInstallTimeoutRef.current = window.setTimeout(() => {
        const healthyUpdates = getDemoInstallStatusUpdates(toInstall, 'healthy', t);

        setDemoStatusOverrides((previousOverrides) => ({
          ...previousOverrides,
          ...healthyUpdates,
        }));
        demoInstallTimeoutRef.current = null;
      }, DEMO_BUNDLE_INSTALL_DURATION_MS);
    },
    [resolvedScenarioId, t],
  );

  const setDisconnectedPreflightItemChecked = useCallback(
    (itemId: DisconnectedCatalogPreflightItemId, checked: boolean) => {
      setDisconnectedPreflightChecked((prev) => ({
        ...prev,
        [itemId]: checked,
      }));
    },
    [],
  );

  const activeLayoutVariant = useMemo(
    () => getInventoryLayoutVariantById(layoutVariants, resolvedLayoutVariantId),
    [layoutVariants, resolvedLayoutVariantId],
  );

  const value = useMemo(
    () => ({
      activeLayoutVariant,
      activeScenario,
      demoStatusOverrides,
      disconnectedPreflightChecked,
      isDisconnectedPreflightComplete,
      layoutVariantId: resolvedLayoutVariantId,
      layoutVariants,
      requiresDisconnectedPreflight,
      scenarioId: resolvedScenarioId,
      scenarios,
      setDisconnectedPreflightItemChecked,
      setLayoutVariantId,
      setScenarioId,
      simulateDemoBundleInstall,
    }),
    [
      activeLayoutVariant,
      activeScenario,
      demoStatusOverrides,
      disconnectedPreflightChecked,
      isDisconnectedPreflightComplete,
      layoutVariants,
      requiresDisconnectedPreflight,
      resolvedLayoutVariantId,
      resolvedScenarioId,
      scenarios,
      setDisconnectedPreflightItemChecked,
      setLayoutVariantId,
      setScenarioId,
      simulateDemoBundleInstall,
    ],
  );

  return (
    <VirtCapabilityDemoContext.Provider value={value}>
      {children}
    </VirtCapabilityDemoContext.Provider>
  );
};

export const useVirtCapabilityDemo = (): VirtCapabilityDemoContextValue => {
  const context = useContext(VirtCapabilityDemoContext);
  if (!context) {
    throw new Error('useVirtCapabilityDemo must be used within VirtCapabilityDemoProvider');
  }
  return context;
};
