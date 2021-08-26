import { createDiscussionCommand } from './core/commands/createDiscussionCommand';

import { createDiscussionSubscriptionCommand } from './subscriptions/createDiscussionSubscriptionCommand';
import { changeDiscussionSubscriptionTypeCommand } from './subscriptions/changeDiscussionSubscriptionTypeCommand';
import { changeDiscussionVisibilityCommand } from './core/commands/changeDiscussionVisibilityCommand';

import { createDiscussionMessageCommand } from './messages/createDiscussionMessageCommand';

import { changeDiscussionMessageVisibilityCommand } from './messages/changeDiscussionMessageVisibilityCommand';

export const discussionService = {
  /**
   * Create new discussion for the common,
   * or for proposal
   */
  create: createDiscussionCommand,

  changeVisibility: changeDiscussionVisibilityCommand,

  subscription: {
    /**
     * Create notification subscription for discussion
     */
    create: createDiscussionSubscriptionCommand,

    /**
     * Updates the Types of the subscription in the backing store. Please note
     * that this function does not check if the user has permission to update
     * the specified subscription
     */
    changeType: changeDiscussionSubscriptionTypeCommand
  },

  messages: {
    /**
     * Create new message in discussion
     */
    create: createDiscussionMessageCommand,
    /**
     * Change discussion message visibility
     */
    changeVisibility: changeDiscussionMessageVisibilityCommand
  }
};
