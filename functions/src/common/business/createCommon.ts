import { firestore } from "firebase-admin";
import Timestamp = firestore.Timestamp;

import { validate } from "../../util/validate";

import { commonDb } from "../database";
import { createEvent } from "../../util/db/eventDbService";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { ICommon } from "../../shared/interfaces/ICommon";
import { ICommonLink } from "../../shared/interfaces/ICommonLink";
import { ICommonRule } from "../../shared/interfaces/ICommonRule";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";
import { createCommonDataValidationScheme } from "../../shared/schemas/createCommonDataValidationScheme";

/**
 * Creates common for the provided payload. Please note that this is
 * not *Authenticated* so use it with care
 *
 * @throws { ValidationError } - If there are validation errors in the payload
 * @throws { NotFoundError } - If there was no user found for the user id
 *
 * @param payload - The data from witch the common will be created
 *
 * @returns - The created common
 */
export const createCommon = async (
  payload: CreateCommonPayload
): Promise<ICommon> => {
  await validate<CreateCommonPayload>(
    payload,
    createCommonDataValidationScheme
  );

  const {
    name,
    image,
    rules,
    links,
    userId,
    byline,
    description,
    contributionType,
    contributionAmount,
    zeroContribution,
    searchable,
  } = payload;

  const common = await commonDb.add({
    name,
    image,

    rules: (rules as ICommonRule[]) || [],
    links: (links as ICommonLink[]) || [],

    members: [
      {
        userId,
        joinedAt: Timestamp.now(),
      },
    ],

    metadata: {
      byline,
      description,
      contributionType,

      founderId: userId,
      minFeeToJoin: contributionAmount,
      zeroContribution,
      searchable,
    },

    register: "na",
    reservedBalance: 0,
    active: true,
  });

  // Broadcast the common created event
  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_CREATED,
  });

  return common;
};
