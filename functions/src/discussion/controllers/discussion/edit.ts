import { responseExecutor } from '../../../util'
import { NextFunction, Request, Response } from 'express'
import { discussionDb } from '../../db'
import { object, string } from 'yup'

const editDiscussionDataScheme = object({
    id: string().required(),
    title: string(),
    description: string(),
})

export const editDiscussionController = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const {
                user: { uid: userId },
            } = req

            const { id, ...updateDoc } = await editDiscussionDataScheme.validate(req.body)

            const discussion = await discussionDb.getDiscussion(id, true)
            if (discussion.ownerId !== userId) {
                throw new Error(`Only discussion owner can edit discussion`)
            }

            await discussionDb.updateDiscussion(id, updateDoc)

            const updatedDiscussion = await discussionDb.getDiscussion(id, true)
            return { data: updatedDiscussion };
        },
        {
            req,
            res,
            next,
            successMessage: `Updated discussion`,
        }
    )
