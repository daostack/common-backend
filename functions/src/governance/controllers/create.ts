import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../util';
import { validate } from '../../util';
import { GovernanceDraft, governanceSchema } from '../../shared/schemas/governance/governanceDraft'
import { governanceService } from '../services';
import { GovernanceDb } from '../db';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { v4 } from 'uuid';
import { UnstructuredRules } from '../../shared/interfaces/governance/UnstructuredRules';
import { Proposals } from '../../shared/interfaces/governance/proposals';

type GovernanceCreationRequest = Request<{ [key in string] }, unknown, { governanceDraft: GovernanceDraft }>

/**
 * The assumption is the common already exists as draft
 */
export const create = async (req: GovernanceCreationRequest, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            // const { user: { uid: userId } } = req;

            const { governanceDraft } = req.body;

            const validatedGovernanceDraft = await validate(governanceDraft, governanceSchema);

            try {
                GovernanceDb.get({ commonId: governanceDraft.commonId })
            } catch (e) {
                logger.notice("could not find governance, creating...", governanceDraft)
            }

            const { proposals, actions, circles, tokenPool, consequences, commonId, unstructuredRules } = validatedGovernanceDraft;

            const formattedUnstructuredRules = unstructuredRules.reduce((prev, next) => ({ ...prev, [v4()]: next }), {})

            const structuredGovernance: Governance = {
                proposals,
                circles: formattedCircles,
                unstructuredRules: formattedUnstructuredRules,
                actions,
                consequences,
                tokenPool,
                commonId
            }

            return await governanceService.create(structuredGovernance);
        },
        {
            req,
            res,
            next,
            successMessage: `Created governance`
        }
    );
