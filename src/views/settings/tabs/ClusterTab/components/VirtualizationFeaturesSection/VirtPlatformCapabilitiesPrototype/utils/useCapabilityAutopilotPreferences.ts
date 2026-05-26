import { useCallback, useEffect, useRef, useState } from 'react';

import { KUBEVIRT_HYPERCONVERGED, OPENSHIFT_CNV } from '@kubevirt-utils/constants/constants';
import { HyperConvergedModel } from '@kubevirt-utils/models';
import { useAccessReview } from '@openshift-console/dynamic-plugin-sdk';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';

import { getDefaultAutopilotById } from './getDefaultAutopilotById';
import { resolveScenarioAutopilotById } from './resolveScenarioAutopilotById';
import { CapabilityId } from './types';

const getAllAutopilotOff = (capabilityIds: CapabilityId[]): Record<CapabilityId, boolean> =>
  capabilityIds.reduce((acc, id) => ({ ...acc, [id]: false }), {} as Record<CapabilityId, boolean>);

export const useCapabilityAutopilotPreferences = (capabilityIds: CapabilityId[]) => {
  const { activeScenario, scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const previousScenarioIdRef = useRef<null | string>(null);

  const [autopilotById, setAutopilotById] =
    useState<Record<CapabilityId, boolean>>(getDefaultAutopilotById);
  const [isGlobalAutopilotEnabled, setIsGlobalAutopilotEnabled] = useState(false);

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
        setIsGlobalAutopilotEnabled(false);
        setAutopilotById(getAllAutopilotOff(capabilityIds));
      }
      return;
    }

    if (!scenarioChanged) {
      return;
    }

    setIsGlobalAutopilotEnabled(activeScenario.isGlobalAutopilotEnabled ?? false);
    setAutopilotById(resolveScenarioAutopilotById(activeScenario));
  }, [activeScenario, capabilityIds, isLiveScenario, scenarioId]);

  const setAutopilotEnabled = useCallback((id: CapabilityId, enabled: boolean) => {
    setAutopilotById((prev) => ({ ...prev, [id]: enabled }));
  }, []);

  const setGlobalAutopilotEnabled = useCallback(
    (enabled: boolean) => {
      setIsGlobalAutopilotEnabled(enabled);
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
