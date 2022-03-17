import { firestore } from 'firebase-admin';
import Timestamp = firestore.Timestamp;

import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db';

import { ICommonLink } from '../../shared/interfaces/ICommonLink';
import { ICommonRule } from '../../shared/interfaces/ICommonRule';
import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';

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
