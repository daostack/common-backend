import { ACTIONS } from "../../shared/enums";
import { CommonMember } from "../../shared/interfaces";
import { AssignCircleActionArgs } from "../../shared/schemas";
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
