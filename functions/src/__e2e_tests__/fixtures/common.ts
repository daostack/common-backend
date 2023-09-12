import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { UnstructuredRule } from "../../shared/interfaces";
import { ApiEndpoints, api } from "../api";
import { CreatedFirebaseUser } from "./firebaseUser";
import { flushTriggers, signInUser } from "../utils/firebase";

type Link = {
  title: string;
  value: string;
};

export type Common = {
  name: string;
  image: string;
  byline?: string;
  description?: string;
  links?: Link[];
  video?: Link;
  gallery?: Link[];
  tags?: string[];
  searchable?: boolean;
  useTemplate: boolean;
  unstructuredRules?: UnstructuredRule[];
  memberAdmittanceOptions: {
    minFeeOneTime: { currency: "ILS" | "USD"; amount: number } | null;
    minFeeMonthly: { currency: "ILS" | "USD"; amount: number } | null;
    paymentMustGoThrough?: boolean;
  };
  rootCommonId?: string;
};
export type CreatedCommon = Common & {
  id: string;
};
export const commonFactory = Factory.define<Common, { owner: CreatedFirebaseUser }, CreatedCommon>(
  ({ onCreate, transientParams }) => {
    onCreate(async (payload) => {
      const { owner } = transientParams;
      if (!owner) throw new Error("Owner is required to create common");
      const auth = await signInUser(owner.email, owner.password);
      const res = await api.post(ApiEndpoints.CreateCommon, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
        validateStatus: (status) => status === 200,
      });
      await flushTriggers();
      return {
        ...payload,
        id: res.data.id,
      };
    });

    return {
      name: faker.string.alpha(30),
      image: faker.image.url(),
      useTemplate: true,
      memberAdmittanceOptions: {
        minFeeOneTime: null,
        minFeeMonthly: null,
        paymentMustGoThrough: false,
      },
    };
  },
);
