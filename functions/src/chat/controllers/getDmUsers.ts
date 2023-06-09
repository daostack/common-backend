import { isCommonMember } from '../../commons/business'
import { commonsDb } from '../../commons/db/common'
import { responseExecutor } from '../../util/responseExecutor'
import { NextFunction, Request, Response } from 'express'
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers'
import { sortBy, uniqBy } from 'lodash'
import { userDb } from '../../users/db'
import { isDefined } from '../../util/isDefined'

export const getDmUsers = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const allCommons = await commonsDb.list()
            const membersInUserCommons = await Promise.all(
                allCommons.map(async (common) => {
                    if (await isCommonMember(common.id, req.user.uid, false)) {
                        return CommonMembersSubcollectionDb.getMany({ commonId: common.id }).then((members) =>
                            members.filter((member) => member.userId !== req.user.uid)
                        )
                    }
                })
            ).then((members) => members.filter(isDefined).flat())
            const users = await Promise.all(
                uniqBy(membersInUserCommons, 'userId').map(async (member) => {
                    const user = await userDb.get(member.userId, true)
                    return user
                })
            )
            const data = sortBy(users, 'firstName').map((user) => ({
                uid: user.uid,
                firstName: user.firstName,
                lastName: user.lastName,
                displayName: user.displayName,
                photoURL: user.photoURL,
            }))

            return { data }
        },
        {
            req,
            res,
            next,
            successMessage: 'Ok',
        }
    )
}
