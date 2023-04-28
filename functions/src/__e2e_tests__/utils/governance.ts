import { Governance } from "../../shared/interfaces/governance/Governance";
import { Collection, getCollection, transformFirebaseDataList } from "./firebase";

export const getGovernance = async (
  commonId: string
): Promise<Governance | null> => {
  const list = await getCollection<Governance>(Collection.Governance)
    .where("commonId", "==", commonId)
    .get();

  return transformFirebaseDataList<Governance>(list)[0] || null;
};
