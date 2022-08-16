import { Request, Response, NextFunction } from "express";
import { responseExecutor } from "../../../util";
import { createDiscussionDataValidationScheme } from '../../../shared/schemas/createDiscussion';
import { createDiscussionService } from '../../services'

export const createDiscussion = async (req: Request, res: Response, next: NextFunction) => (
    await responseExecutor(
        async () => {

            const validated = await createDiscussionDataValidationScheme.validate({
                ...req.body,
                ownerId: req.user.uid
            });

            return await createDiscussionService(validated);

        }, {
        req,
        res,
        next,
        successMessage: 'Discussion created successfully'
    })
)