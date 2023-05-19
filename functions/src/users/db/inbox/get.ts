import { InboxItem } from '../../../shared/interfaces/InboxItem';
import { NotFoundError } from '../../../util/errors';
import { InboxItemsSubcollection } from './InboxCollection';

async function get(itemId: string, userId: string, throws: true): Promise<InboxItem | never>;
async function get(itemId: string, userId: string, throws: false): Promise<InboxItem | undefined>;
async function get(itemId: string, userId: string, throws: boolean) {
    if (!itemId) return undefined;
    if (!userId) return undefined;

    const inboxItem = (await InboxItemsSubcollection(userId)
        .where('itemId', '==', itemId)
        .get()).docs || [];

    if (throws === true) {
        if (inboxItem[0]) return inboxItem[0].data() as InboxItem
        else throw new NotFoundError(itemId, 'InboxItem');
    };

    return inboxItem[0]?.data();
}

export { get }