import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db';

import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { validatedAnCreateGovernance } from '../../governance/business/validatedAnCreateGovernance';

import governanceMVPtemplate from '../../util/templates/governanceMVPTemplate.json'
import DSGTemplate from '../../util/templates/DSGTemplate.json'
import { addCommonMember } from '../business';
import { circleIndexGuard } from '../../util/circleIndexGuard';
import { governanceService } from '../../governance/services';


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
        useDSG,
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
            links,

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
            links,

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

        const govTemplate = useDSG ? DSGTemplate : governanceMVPtemplate

        const structuredGovernance = await validatedAnCreateGovernance(common.id, { ...govTemplate, unstructuredRules })

        const governance = await governanceService.create(structuredGovernance)

        const circles = governance.circles.map((_c, index) => circleIndexGuard(index))

        await addCommonMember(common, userId, circles, {})

        return { ...common, governanceId: governance.id }
    }
};
