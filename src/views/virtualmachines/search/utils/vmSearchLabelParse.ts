/** Parse `key=value` label token (first `=` separates key from value). */
export const parseVmSearchLabelPair = (
  token: string,
): { key: string; value: string } | undefined => {
  const eq = token.indexOf('=');
  if (eq <= 0) {
    return undefined;
  }
  return { key: token.slice(0, eq), value: token.slice(eq + 1) };
};
