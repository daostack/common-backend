import { firestore } from 'firebase-admin';
import Timestamp = firestore.Timestamp;

import { validate } from '../../util/validate';

import { commonDb } from '../database';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { ICommon } from '../../shared/interfaces/ICommon';
import { ICommonLink } from '../../shared/interfaces/ICommonLink';
import { ICommonRule } from '../../shared/interfaces/ICommonRule';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';
import { createCommonDataValidationScheme } from '../../shared/schemas/createCommonDataValidationScheme';
import { CommonError, ArgumentError } from '../../util/errors';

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
    founderContributionAmount,
    founderСontributionType,
  } = payload;

  let isCommonActive = true;

  // if the common's owner is trying to create a common where new members will need to donate while joining
  // he must donate it in the first queue
  if (!zeroContribution) {
    if (!founderContributionAmount) throw new ArgumentError('founderContributionAmount', founderContributionAmount);

    if (!founderСontributionType) throw new ArgumentError('founderСontributionType', founderСontributionType);

    if (!(contributionAmount > 0))
      throw new CommonError(
        'Positive contribution amount should be provided upon creating a non-zero-contribution common',
        {
          contributionAmount,
        }
      );

    if (founderContributionAmount < contributionAmount) {
      throw new CommonError(
        `You must provide (fund) an amount greater then the 'contributionAmount' for the common you're creating`,
        {
          founderContributionAmount,
          founderСontributionType,
          contributionAmount,
        }
      );
    }

    isCommonActive = false;
  } else if (founderContributionAmount && founderСontributionType) { // if the common's owner wanna donate regardlessly of the conditions above
    isCommonActive = false;
  }

  const common = await commonDb.add({
    name,
    image,

    rules: (rules as ICommonRule[]) || [],
    links: (links as ICommonLink[]) || [],

    members: [{
      userId,
      joinedAt: Timestamp.now()
    }],

    metadata: {
      byline,
      description,
      contributionType,

      founderId: userId,
      minFeeToJoin: contributionAmount,
      ...(
        (!isCommonActive)
        && {
          founderContributionAmount,
          founderСontributionType,
        }
      ),
      zeroContribution,
      searchable,
    },

    register: 'na',
    reservedBalance: 0,
    active: isCommonActive,
  });

  // remove before merging if won't be needed

  // if (!isCommonActive)
  //   await createEvent({
  //     userId,
  //     objectId: common.id,
  //     type: EVENT_TYPES.COMMON_OWNER_PENDING_CONTRIBUTION,
  //   });

  // Broadcast the common created event
  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_CREATED,
  });

  return common;
};
