import {
  FeatureFlagVisibility,
  FeatureFlagsConfig,
} from "../shared/interfaces";

export const isFeatureEnabled = (
  flag: FeatureFlagsConfig["features"][0],
  userId: string
): boolean => {
  if (!flag.enabled) {
    return false;
  }

  if (flag.visibility === FeatureFlagVisibility.ALL) {
    return true;
  } else if (flag.visibility === FeatureFlagVisibility.USERS) {
    return userId ? flag.users.includes(userId) : false;
  }

  return true;
};
