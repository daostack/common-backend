import { onDiscussionDeleted } from './onDiscussionDeleted';
import { onDiscussionCreated } from './onDiscussionCreated';
import { onDiscussionUpdated } from './onDiscussionUpdated';
import { watchForNewMessages } from './watchForNewMessages';
import { watchForDeletedMessages } from './watchForDeletedMessages';

export default {
    onDiscussionDeleted,
    onDiscussionCreated,
    onDiscussionUpdated,
    watchForNewMessages,
    watchForDeletedMessages,
}
