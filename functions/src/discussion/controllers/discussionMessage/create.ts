import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { createDiscussionMessageDataValidationScheme } from "../../../shared/schemas";
import { createDiscussionMessageService } from "../../services";
import { discussionDb } from "../../db";
import { isNil } from "lodash";
import { CommonError } from "../../../util/errors";

export const successMessage = 'Discussion Message created successfully';

export const createDiscussionMessage = async (req: Request, res: Response, next: NextFunction) => (
    await responseExecutor(
        async () => {

            const validated = await createDiscussionMessageDataValidationScheme.validate({
                ...req.body,
                ownerId: req.user.uid
            });

            if (!validated.files.length && isNil(validated.text) && !validated.images.length) {
                throw new CommonError("can't create empty message")
            }

            await discussionDb.getDiscussion(validated.discussionId, true)

            return await createDiscussionMessageService(validated);
        }, {
        req,
        res,
        next,
        successMessage
    })
)
