import { db } from "../../settings";
import { COLLECTIONS } from "../../shared/enums";

// An expensive query that returns all subcommons of a common, other solutions seem unmaintanble until we change db
export const getAllSubCommonIdsByCommonId = async (
  commonId: string
): Promise<string[]> => {
  return getAllSubCommonIdsByCommonIdInternal(commonId, [commonId]);
};

const getAllSubCommonIdsByCommonIdInternal = async (
  commonId: string,
  commons: string[] = []
): Promise<string[]> => {
  // Query for commons where the direct parent's commonId is the current commonId
  const snapshot = await db
    .collection(COLLECTIONS.Commons)
    .where("directParent.commonId", "==", commonId)
    .get();

  if (!snapshot.empty) {
    for (const common of snapshot.docs) {
      commons.push(common.id);

      // Recursively call the function for each direct child
      await getAllSubCommonIdsByCommonIdInternal(common.id, commons);
    }
  }

  return [...new Set(commons)];
};
