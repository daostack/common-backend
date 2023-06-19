import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { ApiEndpoints, api } from "../api";
import { CreatedFirebaseUser } from "./firebaseUser";
import { flushTriggers, signInUser } from "../utils/firebase";
import { CreatedCommon } from "./common";
import { CreatedDiscussion } from "./discussion";

type Link = {
  title: string;
  value: string;
};

type File = {
  title: string;
  value: string;
  size: number;
};

export type DiscussionMessage = {
  commonId: string;
  discussionId: string;
  text?: string;
  images?: Link[];
  files?: File[];
  parentId?: string;
  mentions?: string[];
  tags?: {
    value: string;
  }[];
};
export type CreatedDiscussionMessage = DiscussionMessage & {
  id: string;
  ownerId: string;
};
export const discussionMessageFactory = Factory.define<
  DiscussionMessage,
  {
    common: CreatedCommon;
    member: CreatedFirebaseUser;
    discussion: CreatedDiscussion;
  },
  CreatedDiscussionMessage
>(({ onCreate, transientParams }) => {
  const { common, discussion } = transientParams;
  if (!common) throw new Error('"common" is required to create discussion');
  if (!discussion) throw new Error('"discussion" is required to create discussion');

  onCreate(async (payload) => {
    const { member } = transientParams;
    if (!member) throw new Error('"member" is required to create discussion');
    const auth = await signInUser(member.email, member.password);
    const res = await api.post(ApiEndpoints.CreateDiscussionMessage, payload, {
      headers: {
        Authorization: `${auth.idToken}`,
      },
      validateStatus: (status) => status === 200,
    });
    await flushTriggers();
    return {
      ...payload,
      id: res.data.id,
      ownerId: res.data.ownerId,
      commonId: res.data.commonId,
    };
  });

  return {
    commonId: common.id,
    discussionId: discussion.id,
    text: faker.lorem.paragraph(),
  };
});
