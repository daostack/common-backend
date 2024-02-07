import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { ApiEndpoints, api } from "../api";
import { CreatedFirebaseUser } from "./firebaseUser";
import { flushTriggers, signInUser } from "../utils/firebase";
import { CreatedCommon } from "./common";
import { Discussion } from "../../shared/interfaces";
import type { Except } from "type-fest";
import { Timestamp } from "firebase-admin/firestore";

export type BaseDiscussion = Except<Discussion, "id" | "ownerId" | "createdAt" | "updatedAt" | "isDeleted">;
export type CreatedDiscussion = Discussion;

export const discussionFactory = Factory.define<
  BaseDiscussion,
  { common: CreatedCommon; memberUser: CreatedFirebaseUser },
  CreatedDiscussion
>(({ onCreate, transientParams }) => {
  onCreate(async (payload) => {
    const { common, memberUser: member } = transientParams;
    if (!common) throw new Error('"common" is required to create discussion');
    if (!member) throw new Error('"member" is required to create discussion');
    const auth = await signInUser(member.email, member.password);
    const res = await api.post(ApiEndpoints.CreateDiscussion, payload, {
      headers: {
        Authorization: `${auth.idToken}`,
      },
      validateStatus: (status) => status === 200,
    });
    await flushTriggers();
    return res.data;
  });

  const discussion: BaseDiscussion = {
    title: faker.string.alpha(30),
    message: faker.lorem.paragraph(),
    commonId: transientParams.common?.id || "",
    linkedCommonIds: [],
    lastMessage: Timestamp.fromDate(new Date()),
    files: [],
    images: [],
    followers: [],
    messageCount: 0,
    proposalId: null,
    circleVisibilityByCommon: null,
  };
  return discussion;
});
