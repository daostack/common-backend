export enum FeatureFlagVisibility {
  ALL = "ALL",
  TEAM = "TEAM",
  USERS = "USERS",
}

export enum FeatureFlags {
  AiBot = "AiBot",
  AiBotPro = "AiBotPro",
}

export interface FeatureFlagsConfig {
  features: {
    enabled: boolean;
    feature: FeatureFlags;
    users: string[];
    visibility: FeatureFlagVisibility;
  }[];
  teamIds: string[];
}
