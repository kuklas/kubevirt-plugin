import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { KUBEVIRT_HYPERCONVERGED, OPENSHIFT_CNV } from '@kubevirt-utils/constants/constants';
import { HyperConvergedModel } from '@kubevirt-utils/models';
import { useAccessReview } from '@openshift-console/dynamic-plugin-sdk';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';

import { DEFAULT_AUTOPILOT_BY_ID, getDefaultAutopilotById } from './getDefaultAutopilotById';
import { CapabilityId } from './types';

export const useCapabilityAutopilotPreferences = (capabilityIds: CapabilityId[]) => {
  const { activeScenario, scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const defaultAutopilotById = DEFAULT_AUTOPILOT_BY_ID;
  const previousScenarioIdRef = useRef(scenarioId);

  const [autopilotById, setAutopilotById] =
    useState<Record<CapabilityId, boolean>>(getDefaultAutopilotById);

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
        setAutopilotById(defaultAutopilotById);
      }
      return;
    }

    if (!scenarioChanged) {
      return;
    }

    const resolvePreferences = (
      scenarioValues?: Partial<Record<CapabilityId, boolean>>,
    ): Record<CapabilityId, boolean> =>
      capabilityIds.reduce(
        (acc, id) => ({
          ...acc,
          [id]:
            scenarioValues?.[id] ??
            activeScenario.autopilotById?.[id] ??
            defaultAutopilotById[id] ??
            true,
        }),
        {} as Record<CapabilityId, boolean>,
      );

    setAutopilotById(
      resolvePreferences(activeScenario.savedAutopilotById ?? activeScenario.autopilotById),
    );
  }, [
    activeScenario.autopilotById,
    activeScenario.savedAutopilotById,
    capabilityIds,
    defaultAutopilotById,
    isLiveScenario,
    scenarioId,
  ]);

  const isGlobalAutopilotEnabled = useMemo(
    () => capabilityIds.every((id) => autopilotById[id]),
    [autopilotById, capabilityIds],
  );

  const setAutopilotEnabled = useCallback((id: CapabilityId, enabled: boolean) => {
    setAutopilotById((prev) => ({ ...prev, [id]: enabled }));
  }, []);

  const setGlobalAutopilotEnabled = useCallback(
    (enabled: boolean) => {
      setAutopilotById(
        capabilityIds.reduce(
          (acc, id) => ({ ...acc, [id]: enabled }),
          {} as Record<CapabilityId, boolean>,
        ),
      );
    },
    [capabilityIds],
  );

  const canManageAutopilotResolved = canManageAutopilotLoaded && canManageAutopilot;

  return {
    autopilotById,
    canManageAutopilot: canManageAutopilotResolved,
    canManageAutopilotLoaded,
    isGlobalAutopilotEnabled,
    setAutopilotEnabled,
    setGlobalAutopilotEnabled,
  };
};
