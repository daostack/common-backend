import { db } from "../../settings";
import { COLLECTIONS } from "../enums";
import { FeatureFlagsConfig } from "../interfaces";

export const featureFlagsCollection = db
  .collection(COLLECTIONS.FeatureFlags)
  .withConverter<FeatureFlagsConfig>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot
    ): FeatureFlagsConfig {
      return snapshot.data() as FeatureFlagsConfig;
    },

    toFirestore(object): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const getFeatureFlagsConfig = async () => {
  const featureFlags = await featureFlagsCollection.doc("feature").get();
  return featureFlags.data();
};
