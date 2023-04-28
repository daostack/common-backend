import {
  ACTIONS,
  AssignCircleActionArgs,
  CommonMember,
  EVENT_TYPES,
  LeaveCommon,
  MemberAdmittance,
  MemberAdmittanceArgs,
  PROPOSALS,
} from "../../shared";
import { HttpConnector } from "../http.connector";
import {
  Collection,
  getSubCollection,
  SubCollections,
  transformFirebaseDataList,
} from "./firebase";
import { runProposalFlow } from "./proposals";

export const addMemberToCircle = async (
  args: AssignCircleActionArgs,
  http: HttpConnector
): Promise<void> => {
  return http.post<void>("/proposals/action", {
    args,
    type: ACTIONS.ASSIGN_CIRCLE,
  });
};


export const joinCommon = async (commonId: string, http: HttpConnector) => {
  const args: MemberAdmittanceArgs = {
    commonId,
    proposerId: http.logged.uid,
    title: "Request to join",
    description: "I'm cool",
    images: [],
    links: [],
    files: [],
    feeOneTime: null,
    feeMonthly: null,
    fromSupportersFlow: false,
    receiveEmails: false,
    userWhatsapp: false,
    circleVisibility: []
  };

  const proposal = await http.post<MemberAdmittance>("/proposals/create", {
    args,
    type: PROPOSALS.MEMBER_ADMITTANCE,
  });

  await runProposalFlow(proposal.id, EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED);

  return proposal;
};

export const leaveCommon = async (commonId: string, http: HttpConnector) => {
  const args: LeaveCommon = {
    commonId,
    userId: 'dum'
  }
  await http.post("/common/leave", args);
}

export const getCommonMembers = async (commonId: string) => {
  const result = await getSubCollection<CommonMember>(
    Collection.Daos,
    commonId,
    SubCollections.Members
  ).get();

  return transformFirebaseDataList<CommonMember>(result);
};

export const getCommonMember = async (commonId: string, userId: string) => {
  const result = await getSubCollection<CommonMember>(
    Collection.Daos,
    commonId,
    SubCollections.Members
  )
    .where("userId", "==", userId)
    .get();

  if (result.docs.length === 0) {
    return undefined;
  }

  return result.docs[0].data();
};

export const isCommonMember = async (commonId: string, userId: string) => {
  return (await getCommonMember(commonId, userId)) !== undefined;
};
