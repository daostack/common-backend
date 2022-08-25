import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { discussionMessageDb } from "../../db";
import { ArgumentError, CommonError } from "../../../util/errors";
import { deleteDiscussionMessageService } from "../../services";


export const deleteDiscussionMessage = async (req: Request, res: Response, next: NextFunction) => (
    await responseExecutor(
        async () => {

            if (!req.body.id) throw new ArgumentError('id')

            const discussionMessage = await discussionMessageDb.getDiscussionMessage(req.body.id)

            if (!discussionMessage) throw new CommonError("Message doesn't exist", req.body.id)
            if (discussionMessage.ownerId !== req.user.uid) throw new CommonError("Can't delete message that is not yours", req.body.id)

            return await deleteDiscussionMessageService(req.body.id);
        }, {
        req,
        res,
        next,
        successMessage: 'Discussion Message deleted successfully'
    })
)