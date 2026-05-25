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

import {
  DEFAULT_DEMO_SCENARIO_ID,
  DemoScenario,
  DemoScenarioId,
  getDemoScenarioById,
  getDemoScenarios,
} from '../utils/demoScenarios';

const DEMO_SCENARIO_STORAGE_KEY = 'virt-platform-capabilities-demo-scenario';

const readStoredScenarioId = (validIds: DemoScenarioId[]): DemoScenarioId => {
  const stored = localStorage.getItem(DEMO_SCENARIO_STORAGE_KEY) as DemoScenarioId | null;
  if (stored && validIds.includes(stored)) {
    return stored;
  }
  return DEFAULT_DEMO_SCENARIO_ID;
};

type VirtCapabilityDemoContextValue = {
  activeScenario: DemoScenario;
  scenarioId: DemoScenarioId;
  scenarios: DemoScenario[];
  setScenarioId: (id: DemoScenarioId) => void;
};

const VirtCapabilityDemoContext = createContext<null | VirtCapabilityDemoContextValue>(null);

type VirtCapabilityDemoProviderProps = {
  children: ReactNode;
};

export const VirtCapabilityDemoProvider: FC<VirtCapabilityDemoProviderProps> = ({ children }) => {
  const { t } = useKubevirtTranslation();
  const scenarios = useMemo(() => getDemoScenarios(t), [t]);
  const validScenarioIds = useMemo(() => scenarios.map((scenario) => scenario.id), [scenarios]);

  const [scenarioId, setScenarioIdState] = useState<DemoScenarioId>(() =>
    readStoredScenarioId(validScenarioIds),
  );

  const resolvedScenarioId = validScenarioIds.includes(scenarioId)
    ? scenarioId
    : DEFAULT_DEMO_SCENARIO_ID;

  useEffect(() => {
    if (resolvedScenarioId !== scenarioId) {
      setScenarioIdState(resolvedScenarioId);
    }
  }, [resolvedScenarioId, scenarioId]);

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

  const activeScenario = useMemo(
    () => getDemoScenarioById(scenarios, resolvedScenarioId),
    [resolvedScenarioId, scenarios],
  );

  const value = useMemo(
    () => ({
      activeScenario,
      scenarioId: resolvedScenarioId,
      scenarios,
      setScenarioId,
    }),
    [activeScenario, resolvedScenarioId, scenarios, setScenarioId],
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
