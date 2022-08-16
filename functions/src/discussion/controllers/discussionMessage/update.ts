import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { updateDiscussionMessageDataValidationScheme } from '../../../shared/schemas/updateDiscussionMessage';
import { discussionMessageDb } from "../../db";
import { updateDiscussionMessageService } from "../../services";
import { CommonError } from "../../../util/errors";


export const updateDiscussionMessage = async (req: Request, res: Response, next: NextFunction) => (
    await responseExecutor(
        async () => {

            const validatedPayload = await updateDiscussionMessageDataValidationScheme.validate(req.body);

            const exists = await discussionMessageDb.getDiscussionMessage(validatedPayload.discussionMessageId)

            if (!exists) throw new CommonError('You cannot update this discussion message', { message: exists, validatedPayload });

            return await updateDiscussionMessageService(validatedPayload);

        }, {
        req,
        res,
        next,
        successMessage: 'Discussion Message updated successfully'
    })
)