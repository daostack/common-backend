import { get, getMany } from './get'
import { update } from './update'
import { deleteCommonMember } from './delete'
import { add } from './add'
import { getCommonsOfUser } from './getCommonsOfUser'
import { getCircleMembers } from './getCircleMembers'

export const CommonMembersSubcollectionDb = {
    add,
    get,
    getMany,
    update,
    delete: deleteCommonMember,
    getCommonsOfUser,
    getCircleMembers
}