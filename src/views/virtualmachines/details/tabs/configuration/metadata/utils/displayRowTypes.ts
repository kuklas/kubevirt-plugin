export type DisplayRow =
  | { entries: [string, string][]; groupId: string; type: 'label-group' }
  | { entry: [string, string]; type: 'label' }
  | { keys: [string, string][]; type: 'system' };
