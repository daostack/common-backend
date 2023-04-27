import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db/common';

import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { validatedAnCreateGovernance } from '../../governance/business/validatedAnCreateGovernance';

import { getGovernanceMVPTemplate } from '../../util/templates/governanceMVPTemplate'
import { unsafeAddCommonMember } from '../business';
import { governanceService } from '../../governance/services';
import { CommonError } from '../../util/errors';
import { CURRENCIES } from '../../shared/enums/CURRENCIES';
import { DbOperationConfig } from '../../util/db/operations';


export const create = async (payload: CreateCommonPayload, config?: DbOperationConfig) => {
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
        throw new CommonError("unsupported", { useTemplate })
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

        }, config);

        const govTemplate = getGovernanceMVPTemplate()

        if (memberAdmittanceOptions && govTemplate?.proposals?.MEMBER_ADMITTANCE) {

            const { minFeeMonthly, minFeeOneTime, paymentMustGoThrough } = memberAdmittanceOptions

            govTemplate.proposals.MEMBER_ADMITTANCE.limitations = {
                ...govTemplate.proposals.MEMBER_ADMITTANCE.limitations,
                ...(typeof minFeeMonthly !== 'undefined' && { minFeeMonthly }),
                ...(typeof minFeeOneTime !== 'undefined' && { minFeeOneTime }),
                ...(typeof paymentMustGoThrough !== 'undefined' && { paymentMustGoThrough }),
            }
        }
        logger.notice(govTemplate)
        const structuredGovernance = await validatedAnCreateGovernance(common.id, govTemplate, unstructuredRules)

        const governance = await governanceService.create(structuredGovernance, config)

        const circleIds = Object.values(governance.circles).map(circle => circle.id)

        await unsafeAddCommonMember(common, userId, circleIds, true, config)
        
        await createEvent({
            userId,
            objectId: common.id,
            type: EVENT_TYPES.COMMON_CREATED,
        }, config);

        return { ...common, governanceId: governance.id }
    }
};
