import { ACTIONS, AssignCircleActionArgs, CommonMember } from "../../shared";
import { HttpConnector } from "../http.connector";
import {
  Collection,
  getSubCollection,
  SubCollections,
  transformFirebaseDataList,
} from "./firebase";

export const addMemberToCircle = async (
  args: AssignCircleActionArgs,
  http: HttpConnector
): Promise<void> => {
  return http.post<void>("/proposals/action", {
    args,
    type: ACTIONS.ASSIGN_CIRCLE,
  });
};

export const getCommonMembers = async (commonId: string) => {
  const result = await getSubCollection<CommonMember>(
    Collection.Daos,
    commonId,
    SubCollections.Members
  ).get();

  return transformFirebaseDataList<CommonMember>(result);
};
