import axios from "axios";
import { env } from "../shared/configs";

export const api = axios.create({
  baseURL: `http://127.0.0.1:5003/${env.secretManagerProject}/europe-west1/api`,
  validateStatus: () => true,
});

export const ApiEndpoints = {
  CreateUser: "/users/create",
  CreateCommon: "/commons/create",
  CreateDiscussion: "/discussions/create",
  LinkStream: "/commons/link-stream",
  MoveStream: "/commons/move-stream",
  UnlinkStream: "/commons/unlink-stream",
  CreateDiscussionMessage: "/discussions/message",
  DeleteDiscussionMessage: "/discussions/message",
  CreateProposal: "/proposals/create",
  ExecuteProposalAction: "/proposals/action",
  GetCommonFeedItems: (commonId: string) => `/commons/${commonId}/feed-items`,
  MarkFeedObjectSeenForUser: "/commons/mark-feed-object-seen-for-user",
};
