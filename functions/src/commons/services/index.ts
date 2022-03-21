import { create } from './create';
import { update } from './update';
import { deleteCommon } from './delete';
import { deactivate } from './deactivate';
import { immediateContribution } from './immediateContribution';

export const commonsServices = {
    create,
    update,
    delete: deleteCommon,
    deactivate,
    immediateContribution,
};
