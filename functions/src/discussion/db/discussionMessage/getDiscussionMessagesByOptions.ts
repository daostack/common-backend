import { Query } from "firebase-admin/firestore";

import { discussionMessageCollection } from "./index";
import { DiscussionMessage } from "../../../shared/interfaces";

interface IGetDiscussionMessagesOptions {
  commonId?: string;
  ownerId?: string;
  parentId?: string;
}

export const getDiscussionMessagesByOptions = async (
  options: IGetDiscussionMessagesOptions
): Promise<DiscussionMessage[]> => {
  let discussionMessagesQuery: Query = discussionMessageCollection;

  if (options.commonId) {
    discussionMessagesQuery = discussionMessagesQuery.where(
      "commonId",
      "==",
      options.commonId
    );
  }

  if (options.ownerId) {
    discussionMessagesQuery = discussionMessagesQuery.where(
      "ownerId",
      "==",
      options.ownerId
    );
  }

  if (options.parentId) {
    discussionMessagesQuery = discussionMessagesQuery.where(
      "parentId",
      "==",
      options.parentId
    );
  }

  return (await discussionMessagesQuery.get()).docs.map((x) =>
    x.data()
  ) as DiscussionMessage[];
};
