import { create } from './create';
import { search } from './search';
import { update } from './update';
import { deleteCommon } from './delete';
import { deactivate } from './deactivate';
import { immediateContribution } from './immediateContribution';

export const commonsControllers = {
    create,
    update,
    search,
    delete: deleteCommon,
    deactivate,
    immediateContribution,
};
