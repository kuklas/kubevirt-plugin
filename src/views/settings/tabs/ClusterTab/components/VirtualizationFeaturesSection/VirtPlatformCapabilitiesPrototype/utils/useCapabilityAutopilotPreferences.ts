import { useCallback, useEffect, useRef, useState } from 'react';

import { KUBEVIRT_HYPERCONVERGED, OPENSHIFT_CNV } from '@kubevirt-utils/constants/constants';
import { HyperConvergedModel } from '@kubevirt-utils/models';
import { useAccessReview } from '@openshift-console/dynamic-plugin-sdk';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';

import { getDefaultAutopilotById } from './getDefaultAutopilotById';
import { resolveScenarioAlternativeOperatorsById } from './resolveScenarioAlternativeOperatorsById';
import { resolveScenarioAutopilotById } from './resolveScenarioAutopilotById';
import { resolveScenarioDisabledOperatorsById } from './resolveScenarioDisabledOperatorsById';
import { resolveScenarioIgnoredOperatorRecommendationRevisionById } from './resolveScenarioIgnoredOperatorRecommendationRevisionById';
import { CapabilityId } from './types';

export const useCapabilityAutopilotPreferences = (capabilityIds: CapabilityId[]) => {
  const { activeScenario, scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const previousScenarioIdRef = useRef<null | string>(null);

  const [autopilotById, setAutopilotById] =
    useState<Record<CapabilityId, boolean>>(getDefaultAutopilotById);
  const [disabledAssetsById, setDisabledAssetsById] = useState<
    Partial<Record<CapabilityId, Record<string, boolean>>>
  >({});
  const [disabledOperatorsById, setDisabledOperatorsById] = useState<
    Partial<Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>>
  >({});
  const [alignedManagedObjectsById, setAlignedManagedObjectsById] = useState<
    Partial<Record<CapabilityId, Record<string, boolean>>>
  >({});
  const [alternativeOperatorsById, setAlternativeOperatorsById] = useState<
    Partial<Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>>
  >({});
  const [ignoredRecommendationRevisionById, setIgnoredRecommendationRevisionById] = useState<
    Partial<Record<CapabilityId, string>>
  >({});
  const [ignoredOperatorRecommendationRevisionById, setIgnoredOperatorRecommendationRevisionById] =
    useState<
      Partial<Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, string>>>>
    >({});
  const [isGlobalAutopilotEnabled, setIsGlobalAutopilotEnabled] = useState(true);

  useAccessReview({
    group: HyperConvergedModel.apiGroup,
    name: KUBEVIRT_HYPERCONVERGED,
    namespace: OPENSHIFT_CNV,
    resource: HyperConvergedModel.plural,
    verb: 'patch',
  });

  const demoPermissionOverride = activeScenario.canManageAutopilot;

  // Prototype (CNV-85794): controls always interactive except demo "No permissions".
  // Wire HyperConverged patch RBAC when autopilot API is available.
  const canManageAutopilot = demoPermissionOverride !== false;
  const canManageAutopilotLoaded = true;

  useEffect(() => {
    const scenarioChanged = previousScenarioIdRef.current !== scenarioId;
    previousScenarioIdRef.current = scenarioId;

    if (isLiveScenario) {
      if (scenarioChanged) {
        setIsGlobalAutopilotEnabled(true);
        setAutopilotById(getDefaultAutopilotById());
        setDisabledAssetsById({});
        setDisabledOperatorsById({});
        setAlignedManagedObjectsById({});
        setAlternativeOperatorsById({});
        setIgnoredRecommendationRevisionById({});
        setIgnoredOperatorRecommendationRevisionById({});
      }
      return;
    }

    if (!scenarioChanged) {
      return;
    }

    setIsGlobalAutopilotEnabled(activeScenario.isGlobalAutopilotEnabled ?? true);
    setAutopilotById(resolveScenarioAutopilotById(activeScenario));
    setDisabledAssetsById({});
    setDisabledOperatorsById(resolveScenarioDisabledOperatorsById(activeScenario));
    setAlignedManagedObjectsById(activeScenario.prealignedManagedAssetsById ?? {});
    setAlternativeOperatorsById(resolveScenarioAlternativeOperatorsById(activeScenario));
    setIgnoredRecommendationRevisionById({});
    setIgnoredOperatorRecommendationRevisionById(
      resolveScenarioIgnoredOperatorRecommendationRevisionById(activeScenario),
    );
  }, [activeScenario, capabilityIds, isLiveScenario, scenarioId]);

  const setAutopilotEnabled = useCallback((id: CapabilityId, enabled: boolean) => {
    setAutopilotById((prev) => ({ ...prev, [id]: enabled }));
    if (enabled) {
      setIgnoredRecommendationRevisionById((prev) => {
        if (!prev[id]) {
          return prev;
        }

        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  }, []);

  const ignoreFeatureRecommendation = useCallback((id: CapabilityId, revision: string) => {
    setIgnoredRecommendationRevisionById((prev) => ({ ...prev, [id]: revision }));
  }, []);

  const ignoreOperatorRecommendation = useCallback(
    (id: CapabilityId, operatorName: VirtualizationFeatureOperators, revision: string) => {
      setIgnoredOperatorRecommendationRevisionById((prev) => ({
        ...prev,
        [id]: { ...(prev[id] ?? {}), [operatorName]: revision },
      }));
    },
    [],
  );

  const setAssetAutopilotEnabled = useCallback(
    (id: CapabilityId, assetName: string, enabled: boolean) => {
      setDisabledAssetsById((prev) => {
        const next = { ...prev };
        const current = { ...(next[id] ?? {}) };
        if (enabled) {
          delete current[assetName];
        } else {
          current[assetName] = true;
        }
        next[id] = current;
        return next;
      });
    },
    [],
  );

  const alignManagedObject = useCallback((id: CapabilityId, assetName: string) => {
    setAlignedManagedObjectsById((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? {}), [assetName]: true },
    }));
  }, []);

  const alignManagedObjects = useCallback((id: CapabilityId, assetNames: string[]) => {
    if (assetNames.length === 0) {
      return;
    }

    setAlignedManagedObjectsById((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? {}),
        ...Object.fromEntries(assetNames.map((assetName) => [assetName, true])),
      },
    }));
  }, []);

  const setOperatorAutopilotEnabled = useCallback(
    (id: CapabilityId, operatorName: VirtualizationFeatureOperators, enabled: boolean) => {
      if (enabled && !isGlobalAutopilotEnabled) {
        setAutopilotById((prev) => ({ ...prev, [id]: true }));
      }

      setDisabledOperatorsById((prev) => {
        const next = { ...prev };
        const current = { ...(next[id] ?? {}) };
        if (enabled) {
          delete current[operatorName];
        } else {
          current[operatorName] = true;
        }
        if (Object.keys(current).length === 0) {
          delete next[id];
        } else {
          next[id] = current;
        }
        return next;
      });

      if (enabled) {
        setIgnoredOperatorRecommendationRevisionById((ignoredPrev) => {
          if (!ignoredPrev[id]?.[operatorName]) {
            return ignoredPrev;
          }

          const ignoredNext = { ...ignoredPrev, [id]: { ...(ignoredPrev[id] ?? {}) } };
          delete ignoredNext[id]?.[operatorName];
          if (Object.keys(ignoredNext[id] ?? {}).length === 0) {
            delete ignoredNext[id];
          }
          return ignoredNext;
        });
      }
    },
    [isGlobalAutopilotEnabled],
  );

  const clearOperatorConfigurationOverrides = useCallback((id: CapabilityId) => {
    setDisabledOperatorsById((prev) => {
      if (!prev[id]) {
        return prev;
      }

      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const setOperatorAlternativeSolution = useCallback(
    (id: CapabilityId, operatorName: VirtualizationFeatureOperators, enabled: boolean) => {
      setAlternativeOperatorsById((prev) => {
        const next = { ...prev };
        const current = { ...(next[id] ?? {}) };
        if (enabled) {
          current[operatorName] = true;
        } else {
          delete current[operatorName];
        }
        if (Object.keys(current).length === 0) {
          delete next[id];
        } else {
          next[id] = current;
        }
        return next;
      });
    },
    [],
  );

  const setGlobalAutopilotEnabled = useCallback(
    (enabled: boolean) => {
      setIsGlobalAutopilotEnabled(enabled);
      if (enabled) {
        setAutopilotById(
          capabilityIds.reduce(
            (acc, id) => ({ ...acc, [id]: true }),
            {} as Record<CapabilityId, boolean>,
          ),
        );
        return;
      }

      setAutopilotById(
        capabilityIds.reduce(
          (acc, id) => ({ ...acc, [id]: false }),
          {} as Record<CapabilityId, boolean>,
        ),
      );
    },
    [capabilityIds],
  );

  const canManageAutopilotResolved = canManageAutopilotLoaded && canManageAutopilot;
  const includeConditionalAssetsWhenHealthy =
    !isLiveScenario && Boolean(activeScenario.includeConditionalAssetsWhenHealthy);

  return {
    alignedManagedObjectsById,
    alignManagedObject,
    alignManagedObjects,
    alternativeOperatorsById,
    autopilotById,
    canManageAutopilot: canManageAutopilotResolved,
    canManageAutopilotLoaded,
    clearOperatorConfigurationOverrides,
    disabledAssetsById,
    disabledOperatorsById,
    ignoredOperatorRecommendationRevisionById,
    ignoredRecommendationRevisionById,
    ignoreFeatureRecommendation,
    ignoreOperatorRecommendation,
    includeConditionalAssetsWhenHealthy,
    isGlobalAutopilotEnabled,
    setAssetAutopilotEnabled,
    setAutopilotEnabled,
    setGlobalAutopilotEnabled,
    setOperatorAlternativeSolution,
    setOperatorAutopilotEnabled,
  };
};
