import React, { createContext, FC, ReactNode, useContext, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import { getPlatformCapabilityDefinitions } from '../utils/capabilities';
import { CapabilityId } from '../utils/types';
import { useCapabilityAutopilotPreferences } from '../utils/useCapabilityAutopilotPreferences';

type VirtPlatformCapabilitiesAutopilotContextValue = ReturnType<
  typeof useCapabilityAutopilotPreferences
>;

const VirtPlatformCapabilitiesAutopilotContext =
  createContext<null | VirtPlatformCapabilitiesAutopilotContextValue>(null);

type VirtPlatformCapabilitiesAutopilotProviderProps = {
  children: ReactNode;
};

export const VirtPlatformCapabilitiesAutopilotProvider: FC<
  VirtPlatformCapabilitiesAutopilotProviderProps
> = ({ children }) => {
  const { t } = useKubevirtTranslation();
  const capabilityIds = useMemo(
    () => getPlatformCapabilityDefinitions(t).map((definition) => definition.id),
    [t],
  );
  const value = useCapabilityAutopilotPreferences(capabilityIds);

  return (
    <VirtPlatformCapabilitiesAutopilotContext.Provider value={value}>
      {children}
    </VirtPlatformCapabilitiesAutopilotContext.Provider>
  );
};

export const useVirtPlatformCapabilitiesAutopilot =
  (): VirtPlatformCapabilitiesAutopilotContextValue => {
    const context = useContext(VirtPlatformCapabilitiesAutopilotContext);
    if (!context) {
      throw new Error(
        'useVirtPlatformCapabilitiesAutopilot must be used within VirtPlatformCapabilitiesAutopilotProvider',
      );
    }
    return context;
  };

export type { CapabilityId };
