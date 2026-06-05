export type RecommendedInstallationOperatorGroup = {
  operators: string[];
  title: string;
};

/** One compact line per feature — avoids repeating the feature name as its only operator bullet. */
export const formatRecommendedInstallationOperatorGroup = (
  group: RecommendedInstallationOperatorGroup,
): string => {
  if (group.operators.length === 0) {
    return group.title;
  }

  if (group.operators.length === 1 && group.operators[0] === group.title) {
    return group.title;
  }

  return `${group.title} — ${group.operators.join(', ')}`;
};
