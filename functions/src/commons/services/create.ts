import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../db';

import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { CreateCommonPayload } from '../../shared/types/CreateCommonPayload';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { validatedAnCreateGovernance } from '../../governance/business/validatedAnCreateGovernance';

import { getGovernanceMVPTemplate } from '../../util/templates/governanceMVPTemplate'
import { getDSGTemplate } from '../../util/templates/DSGTemplate'
import { addCommonMember } from '../business';
import { circleIndexGuard } from '../../util/circleIndexGuard';
import { governanceService } from '../../governance/services';
import { CommonError } from '../../util/errors';
import { getGovernanceHierarchyTemplate } from '../../util/templates/governanceHierarchyTemplate';
import { CURRENCIES } from '../../shared/enums/CURRENCIES';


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
        useHierarchy,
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

        });

        let govTemplate = useDSG ? getDSGTemplate() : getGovernanceMVPTemplate()

        govTemplate = useDSG ? getDSGTemplate() : getGovernanceMVPTemplate()
        govTemplate = useHierarchy ? getGovernanceHierarchyTemplate() : getGovernanceMVPTemplate()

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

        const governance = await governanceService.create(structuredGovernance)

        const circles = Object.keys(governance.circles).map((index) => circleIndexGuard(Number(index)))

        await addCommonMember(common, userId, circles, {})

        await createEvent({
            userId,
            objectId: common.id,
            type: EVENT_TYPES.COMMON_CREATED,
        });

        return { ...common, governanceId: governance.id }
    }
};
