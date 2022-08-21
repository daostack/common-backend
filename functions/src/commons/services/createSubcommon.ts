import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db';

import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { validatedAnCreateGovernance } from '../../governance/controllers/create';

import subCommonTemplate from '../../util/templates/subCommonTemplate.json'
import { addCommonMember } from '../business';
import { governanceDb } from '../../governance/db';
import { CommonMembersSubcollection } from '../db/commonMembers';


interface createSubCommon {
    userId: string
    commonId: string
    circleId: string
}

export const createSubcommon = async (payload: createSubCommon) => {
    const {
        userId,
        circleId,
        commonId
    } = payload;

    const { name } = await commonsDb.get(commonId, true);

    const { circles } = await governanceDb.get({ commonId })

    const circle = circles.find(circle => circle.id === circleId)

    const common = await commonsDb.add({
        name: `${name} Subcommon for ${circle.name} circle`,
        image: '',
        byline: '',
        description: '',
        founderId: userId,
        searchable: false,
        links: [],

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

        directParent: {
            commonId,
            circleId
        }

    });

    const governance = await validatedAnCreateGovernance(userId, common.id, { ...subCommonTemplate, unstructuredRules: {} })

    const parentCommonCircleMembers =
        (await CommonMembersSubcollection(commonId)
            .where("circlesIds", "array-contains", circleId).get())
            .docs

    await Promise.all(parentCommonCircleMembers.map(async doc => {
        const member = doc.data();

        await addCommonMember(common, member.userId, [0], {})
    }))

    await commonsDb.update({ memberCount: parentCommonCircleMembers.length }, common.id)

    await createEvent({
        userId,
        objectId: common.id,
        type: EVENT_TYPES.COMMON_CREATED,
    });

    return { ...common, memberCount: parentCommonCircleMembers.length, governanceId: governance.id }

};
