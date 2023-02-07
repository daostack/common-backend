import { Governance } from "../../shared/interfaces/governance/Governance";
import { getCollection, transformFirebaseDataList } from "./firebase";

export const getGovernance = async (
  commonId: string
): Promise<Governance | null> => {
  const list = await getCollection("governance")
    .where("commonId", "==", commonId)
    .get();
  return transformFirebaseDataList<Governance>(list)[0] || null;
};
