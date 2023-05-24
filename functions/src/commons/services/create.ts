import { createEvent } from '../../util';
import { EVENT_TYPES , COMMON_REGISTERED , COMMON_STATE , CURRENCIES } from '../../shared/enums';
import { commonsDb } from '../db/common';

import { CreateCommonPayload } from '../../shared/types';
import { validatedAnCreateGovernance } from '../../governance/business/validatedAnCreateGovernance';

import { getGovernanceMVPTemplate } from '../../util/templates'
import { addCommonMember } from '../business';
import { governanceService } from '../../governance/services';
import { CommonError } from '../../util/errors';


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
        unstructuredRules,
        memberAdmittanceOptions,
        gallery,
        video,
        tags
    } = payload;

    if (!useTemplate) {
        throw new CommonError("unsupported", { statusCode: 400, useTemplate })
    } else {
        const common = await commonsDb.add({
            name,
            image,
            byline,
            description,
            founderId: userId,
            searchable,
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

            directParent: null

        });

        const govTemplate = getGovernanceMVPTemplate()
        const memberAdmittanceProposal = govTemplate.proposals.MEMBER_ADMITTANCE;

        if (memberAdmittanceOptions && memberAdmittanceProposal) {

            const { minFeeMonthly, minFeeOneTime, paymentMustGoThrough } = memberAdmittanceOptions

            memberAdmittanceProposal.limitations = {
                ...memberAdmittanceProposal.limitations,
                ...(typeof minFeeMonthly !== 'undefined' && { minFeeMonthly }),
                ...(typeof minFeeOneTime !== 'undefined' && { minFeeOneTime }),
                ...(typeof paymentMustGoThrough !== 'undefined' && { paymentMustGoThrough }),
            }
        }
        logger.notice(govTemplate)
        const structuredGovernance = await validatedAnCreateGovernance(common.id, govTemplate, unstructuredRules)

        const governance = await governanceService.create(structuredGovernance)

        const circleIds = Object.values(governance.circles).map(circle => circle.id)

        await addCommonMember(common, userId, circleIds, true)

        await createEvent({
            userId,
            objectId: common.id,
            type: EVENT_TYPES.COMMON_CREATED,
        });

        return { ...common, governanceId: governance.id }
    }
};
