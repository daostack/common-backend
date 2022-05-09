import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db';

import { CommonLink } from '../../shared/interfaces/commons/CommonLink';
import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';


export const create = async (payload: CreateCommonPayload) => {
    const {
        name,
        image,
        links,
        userId,
        byline,
        description,
        searchable,
    } = payload;

    let state: COMMON_STATE;


    const common = await commonsDb.add({
        name,
        image,
        byline,
        description,
        founderId: userId,
        searchable,
        links: (links as CommonLink[]) || [],

        raised: 0,
        balance: 0,
        reservedBalance: 0,
        proposalCount: 0,
        discussionCount: 0,
        messageCount: 0,
        register: COMMON_REGISTERED.NA,

        members: null,

        state,
        governanceId: null,
        score: 0,

    });

    await createEvent({
        userId,
        objectId: common.id,
        type: EVENT_TYPES.COMMON_CREATED,
    });

    return common;
};
