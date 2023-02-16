import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db/common';

import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { validatedAnCreateGovernance } from '../../governance/business/governanceValidationAndFormat';

import { addCommonMember } from '../business';
import { CommonMembersSubcollection } from '../db/commonMembers/CommonMembersSubcollection';
import { CreateSubCommonPayload } from '../../shared/schemas/createSubCommon';
import { governanceService } from '../../governance/services';
import { findGovCircleWithIndex } from '../../util/helpers/findGovCircleWithIndex';
import { governanceDb } from '../../governance/db';
import { CURRENCIES } from '../../shared/enums/CURRENCIES';
import { getProjectTemplate } from '../../util/templates/projectTemplate';


export const createSubcommon = async (payload: CreateSubCommonPayload) => {
    const {
        userId,
        circleId,
        commonId,
        name,
        image,
        byline,
        description,
        links,
        unstructuredRules,
        gallery,
        video,
        tags
    } = payload;

    const common = await commonsDb.add({
        name,
        image,
        byline,
        description,
        founderId: userId,
        searchable: false,
        links,
        gallery,
        video,
        tags,

        raised: { amount: 0, currency: CURRENCIES.ILS },
        balance: { amount: 0, currency: CURRENCIES.ILS },
        reservedBalance: { amount: 0, currency: CURRENCIES.ILS },
        proposalCount: 0,
        discussionCount: 0,
        messageCount: 0,
        memberCount: 0,
        register: COMMON_REGISTERED.NA,

        state: COMMON_STATE.ACTIVE,
        governanceId: null,
        score: 0,

        directParent: {
            commonId,
            circleId
        }

    });

    const structuredGovernance = await validatedAnCreateGovernance(common.id, getProjectTemplate(), unstructuredRules)

    const governance = await governanceService.create(structuredGovernance)

    const circleIds = Object.values(governance.circles).map(circle => circle.id)

    const parentGovernance = await governanceDb.get({ commonId }, true)

    findGovCircleWithIndex(parentGovernance.circles, circleId)

    const parentCommonCircleMembers = (await CommonMembersSubcollection(commonId).where('circleIds', 'array-contains', circleId).get()).docs.map(mod => mod.data())

    const commonMembersToAdd = [...new Set([...parentCommonCircleMembers.map(member => member.userId), common.founderId])]

    await Promise.all(commonMembersToAdd.map(async uid => {
        await addCommonMember(common, uid, circleIds, true)
    }))

    await commonsDb.update({ memberCount: parentCommonCircleMembers.length }, common.id)

    await createEvent({
        userId,
        objectId: common.id,
        type: EVENT_TYPES.COMMON_CREATED,
    });

    return { ...common, memberCount: parentCommonCircleMembers.length, governanceId: governance.id }

};
