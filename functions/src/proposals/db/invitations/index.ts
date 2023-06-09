import { addInvitation } from './add';
import { getInvitation } from './get';
import { updateInvitation } from './update';


export const invitationsDb = {
    add: addInvitation,
    get: getInvitation,
    update: updateInvitation,
};
