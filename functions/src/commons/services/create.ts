import { firestore } from 'firebase-admin';
import Timestamp = firestore.Timestamp;

import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db';

import { ICommonLink } from '../../shared/interfaces/commons/ICommonLink';
import { ICommonRule } from '../../shared/interfaces/commons/ICommonRule';
import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';
import { CommonError } from '../../util/errors';

/**
 * Creates common for the provided payload.
 *
 * @throws { ValidationError } - If there are validation errors in the payload
 * @throws { NotFoundError } - If there was no user found for the user id
 *
 * @param payload - The data from witch the common will be created
 *
 * @returns - The created common
 */
export const create = async (payload: CreateCommonPayload) => {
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

    let isCommonActive = true;

    // if the common's owner is trying to create a common where new members will need to donate while joining
    // he must donate it in the first queue
    if (!zeroContribution) {
        if (!(contributionAmount > 0))
            throw new CommonError(
                'Positive contribution amount should be provided upon creating a non-zero-contribution common',
                {
                    contributionAmount,
                }
            );

        isCommonActive = false;
    }

    const common = await commonsDb.add({
        name,
        image,

        rules: (rules as ICommonRule[]) || [],
        links: (links as ICommonLink[]) || [],

        members: [{
            userId,
            joinedAt: Timestamp.now(),
        }],

        metadata: {
            byline,
            description,
            contributionType,

            founderId: userId,
            minFeeToJoin: contributionAmount,
            zeroContribution,
            searchable,
        },

        register: COMMON_REGISTERED.NA,
        reservedBalance: 0,
        active: isCommonActive,
        score: 0,
    });

    // Broadcast the common created event
    await createEvent({
        userId,
        objectId: common.id,
        type: EVENT_TYPES.COMMON_CREATED,
    });

    return common;
};
