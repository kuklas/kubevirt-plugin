/** True if a one-line YAML scalar should be quoted for safe round-tripping. */
const mustQuoteYamlScalar = (value: string): boolean => {
  if (value.length === 0) {
    return true;
  }
  if (value.trim() !== value) {
    return true;
  }
  return /[\n\r:#"\\{}\[\],&*|>]/.test(value) || value.includes('  ');
};

/** One `key: value` line similar to how it appears under `metadata.labels` / `metadata.annotations`. */
export const formatLiteralYamlKeyValue = (key: string, value: string): string => {
  if (mustQuoteYamlScalar(value)) {
    return `${key}: ${JSON.stringify(value)}`;
  }
  return `${key}: ${value}`;
};
