import { create } from './create';
import { update } from './update';
import { deleteCommon } from './delete';
import { deactivate } from './deactivate';
import { immediateContribution } from './immediateContribution';
import { leave } from './leave';
import { addFounderToCommonMembers } from './addFounderToCommonMembers'
import { createSubcommon } from './createSubcommon'

export const commonsServices = {
    create,
    update,
    delete: deleteCommon,
    deactivate,
    immediateContribution,
    leave,
    addFounderToCommonMembers,
    createSubcommon
};
