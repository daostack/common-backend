import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db';

import { CommonLink } from '../../shared/interfaces/commons/CommonLink';
import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { validatedAnCreateGovernance } from '../../governance/controllers/create';

import governanceMVPtemplate from '../../util/templates/governanceMVPTemplate.json'
import { addCommonMember } from '../business';


export const create = async (payload: CreateCommonPayload) => {
    const {
        name,
        image,
        links,
        userId,
        byline,
        description,
        searchable,
        useTemplate,
        unstructuredRules
    } = payload;

    if (!useTemplate) {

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
            memberCount: 0,
            register: COMMON_REGISTERED.NA,

            state: COMMON_STATE.DRAFT,
            governanceId: null,
            score: 0,

            directParent: null

        });

        await createEvent({
            userId,
            objectId: common.id,
            type: EVENT_TYPES.COMMON_CREATED,
        });

        return common;
    } else {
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
            memberCount: 0,
            register: COMMON_REGISTERED.NA,

            state: COMMON_STATE.ACTIVE,
            governanceId: null,
            score: 0,

            directParent: null

        });

        const governance = await validatedAnCreateGovernance(userId, common.id, { ...governanceMVPtemplate, unstructuredRules })

        await addCommonMember(common, userId, [0, 1, 2], {})

        return { ...common, governanceId: governance.id }
    }
};
