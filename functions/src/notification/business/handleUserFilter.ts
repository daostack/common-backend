import { NOTIFICATIONS_CONFIG } from "../../shared/configs";

/**
 * [handleUserFilter      - handles adding users to the userFilter of the notification]
 * @param userIDs         - IDs of the owners of the last X messages
 * @param userFilter      - the array of userId of the users that need to recieve the notification
 * @return                - true: the loop got to break; in this scenario we want to stop the loop in 'limitRecipients' as well
 *                          false: when we didn't hit 'break' and we need 'limitRecipients' to keep running
 */
export const handleUserFilter = (
  userIDs: string[],
  userFilter: string[]
): boolean => {
  const discussionMessageOwner = userIDs[0];
  for (
    let i = 1, limitCounter = userFilter.length;
    i < userIDs.length &&
    limitCounter <= NOTIFICATIONS_CONFIG.MAX_NOTIFICATIONS_COUNT;
    i++
  ) {
    if (discussionMessageOwner === userIDs[1] && limitCounter === 0) {
      // don't notify any users, this is a consecutive comment of the same user
      return true;
    }
    if (
      !userFilter.includes(userIDs[i]) &&
      userIDs[i] !== discussionMessageOwner
    ) {
      userFilter.push(userIDs[i]);
    }
    // increment counter for each messageOwner in users, including duplicates, but excluding consecutive duplicates
    if (userIDs[i] !== userIDs[i - 1]) {
      limitCounter++;
    }
  }
  return false;
};
