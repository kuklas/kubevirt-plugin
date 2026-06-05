import { TFunction } from 'i18next';

import { getAutopilotAssetStatusLabel } from './getAutopilotAssetStatusLabel';

const t = ((key: string) => key) as TFunction;

describe('getAutopilotAssetStatusLabel', () => {
  it('uses virt-platform-autopilot render status names', () => {
    expect(getAutopilotAssetStatusLabel('INCLUDED', t)).toBe('Included');
    expect(getAutopilotAssetStatusLabel('EXCLUDED', t)).toBe('Excluded');
    expect(getAutopilotAssetStatusLabel('FILTERED', t)).toBe('Filtered');
    expect(getAutopilotAssetStatusLabel('ERROR', t)).toBe('Error');
  });
});
