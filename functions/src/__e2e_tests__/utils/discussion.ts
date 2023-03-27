import { Discussion } from "../../shared/interfaces/discussions/Discussion";
import { CreateDiscussionPayload } from "../../shared/interfaces/CreateDiscussionPayload";
import { UpdateDiscussionMessage } from "../../shared/schemas/updateDiscussionMessage";
import { CreateDiscussionMessage } from "../../shared/schemas/createDiscussionMessage";
import { DiscussionMessage } from "../../shared/interfaces/discussions/DiscussionMessage";
import { UpdateDiscussion } from "../../shared/schemas/updateDiscussion";

import { HttpConnector } from "../http.connector";

import { Collection, getCollection, getDoc, transformFirebaseDataList } from "./firebase";

export const getDiscussionMessages = async (
  discussionId: string
): Promise<DiscussionMessage[]> => {
  const snapshot = await getCollection<DiscussionMessage>(Collection.DiscussionMessage)
    .where("discussionId", "==", discussionId)
    .get();
  const messages = transformFirebaseDataList<DiscussionMessage>(snapshot);
  return messages;
};

export const createDiscussion = async (
  commonId: string,
  title: string,
  message: string,
  http: HttpConnector
): Promise<Discussion> => {
  const body: CreateDiscussionPayload = {
    commonId,
    title,
    message,
    ownerId: "",
    files: [],
    images: [],
    circleVisibility: [],
  };

  /* eslint-disable */
  const res = await http.post("/discussions/create", body);
  /* eslint-enable */

  return res as Discussion;
};


export const postDiscussionMessage = async (
  discussionId: string,
  text: string,
  ownerId: string,
  commonId: string,
  http: HttpConnector
) => {
  const body: CreateDiscussionMessage = {
    text,
    ownerId,
    commonId,
    discussionId,
    images: [],
    files: [],
    mentions: []
  };

  /* eslint-disable */
  const res = await http.post("/discussions/message", body);
  /* eslint-enable */

  return res as Discussion;
};

export const editDiscussion = async (
  discussionId: string,
  title: string,
  message: string,
  http: HttpConnector
) => {
  const body: UpdateDiscussion = {
    title,
    message,
    discussionId,
  };

  /* eslint-disable */
  const res = await http.patch("/discussions/update", body);
  /* eslint-enable */

  return res as Discussion;
};

export const getDiscussion = async (discussionId: string): Promise<Discussion> => {
  const discussion = await getDoc<Discussion>(Collection.Discussion, discussionId);
  return discussion;
};

export const readFullDiscussion = async (discussionId: string) => {
  const discussion = await getDoc<Discussion>(Collection.Discussion, discussionId);
  const messages = await getDiscussionMessages(discussionId);

  return { discussion, messages };
};

export const editDiscussionMessage = async (
  discussionMessageId: string,
  text: string,   ownerId: string ,
  http: HttpConnector
) => {
  const body: UpdateDiscussionMessage = {
    discussionMessageId,
    text,
    ownerId,
    images: [],
    tags: [],
  };

  /* eslint-disable */
  const res = await http.patch("/discussions/message", body);
  /* eslint-enable */

  return res as Discussion;
};
