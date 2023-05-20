import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { createDiscussionMessageDataValidationScheme } from "../../../shared/schemas/createDiscussionMessage";
import { createDiscussionMessageService } from "../../services";
import { discussionDb } from "../../db";

export const successMessage = 'Discussion Message created successfully';

export const createDiscussionMessage = async (req: Request, res: Response, next: NextFunction) => (
    await responseExecutor(
        async () => {

            const validated = await createDiscussionMessageDataValidationScheme.validate({
                ...req.body,
                ownerId: req.user.uid
            });

            await discussionDb.getDiscussion(validated.discussionId, true)

            return await createDiscussionMessageService(validated);
        }, {
        req,
        res,
        next,
        successMessage
    })
)