import { formatLiteralYamlKeyValue } from './formatLiteralYamlKeyValue';

describe('formatLiteralYamlKeyValue', () => {
  it('leaves simple scalars unquoted', () => {
    expect(formatLiteralYamlKeyValue('app', 'nginx')).toBe('app: nginx');
  });

  it('quotes values that need escaping', () => {
    expect(formatLiteralYamlKeyValue('note', 'has: colon')).toBe('note: "has: colon"');
    expect(formatLiteralYamlKeyValue('k', '')).toBe('k: ""');
  });
});
