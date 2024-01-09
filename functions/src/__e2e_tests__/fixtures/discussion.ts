import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { ApiEndpoints, api } from "../api";
import { CreatedFirebaseUser } from "./firebaseUser";
import { flushTriggers, signInUser } from "../utils/firebase";
import { CreatedCommon } from "./common";
import { DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";

type Link = {
  title: string;
  value: string;
};

export type Discussion = {
  title: string;
  message: string;
  commonId: string;
  files?: Link[];
  images?: Link[];
  circleVisibility?: string[];
  predefinedType?: DISCUSSION_PREDEFINED_TYPES;
};
export type CreatedDiscussion = Discussion & {
  id: string;
  ownerId: string;
};
export const discussionFactory = Factory.define<
  Discussion,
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
    return {
      ...payload,
      id: res.data.id,
      ownerId: res.data.ownerId,
      commonId: res.data.commonId,
    };
  });

  return {
    title: faker.string.alpha(30),
    message: faker.lorem.paragraph(),
    commonId: transientParams.common?.id || "",
  };
});
