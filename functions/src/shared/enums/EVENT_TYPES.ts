export enum EVENT_TYPES {
  // Common related events
  COMMON_CREATED = "commonCreated",
  COMMON_CREATION_FAILED = "commonCreationFailed",
  COMMON_WHITELISTED = "commonWhitelisted",
  COMMON_MEMBER_ADDED = "commonMemberAdded",
  COMMON_MEMBER_REMOVED = "commonMemberRemoved",
  COMMON_UPDATED = "commonUpdated",
  COMMON_GOVERNANCE_UPDATED = "commonGovernanceUpdated",
  COMMON_DEACTIVATED = "commonDeactivated",
  USER_FOLLOWED_COMMON = "userFollowedCommon",
  USER_UNFOLLOWED_COMMON = "userUnfollowedCommon",
  USER_LEFT_COMMON = "userLeftCommon",
  USER_LEFT_CIRCLE = "userLeftCircle",

  // Request to join related events
  REQUEST_TO_JOIN_CREATED = "requestToJoinCreated",
  REQUEST_TO_JOIN_ACCEPTED = "requestToJoinAccepted",
  REQUEST_TO_JOIN_REJECTED = "requestToJoinRejected",
  REQUEST_TO_JOIN_COMPLETED = "requestToJoinCompleted",

  // Assign circle proposal related events
  ASSIGN_CIRCLE_PROPOSAL_CREATED = "assignCircleProposalCreated",
  ASSIGN_CIRCLE_PROPOSAL_ACCEPTED = "assignCircleProposalAccepted",
  ASSIGN_CIRCLE_PROPOSAL_REJECTED = "assignCircleProposalRejected",
  ASSIGN_CIRCLE_PROPOSAL_COMPLETED = "assignCircleProposalCompleted",

  DELETE_COMMON_PROPOSAL_CREATED = "deleteCommonProposalCreated",
  DELETE_COMMON_PROPOSAL_ACCEPTED = "deleteCommonProposalAccepted",
  DELETE_COMMON_PROPOSAL_REJECTED = "deleteCommonProposalRejected",
  DELETE_COMMON_PROPOSAL_COMPLETED = "deleteCommonProposalCompleted",

  CREATE_CIRCLE_PROPOSAL_CREATED = "createCircleProposalCreated",
  CREATE_CIRCLE_PROPOSAL_ACCEPTED = "createCircleProposalAccepted",
  CREATE_CIRCLE_PROPOSAL_REJECTED = "createCircleProposalRejected",
  CREATE_CIRCLE_PROPOSAL_COMPLETED = "createCircleProposalCompleted",

  // Remove circle proposal related events
  REMOVE_CIRCLE_PROPOSAL_CREATED = "removeCircleProposalCreated",
  REMOVE_CIRCLE_PROPOSAL_ACCEPTED = "removeCircleProposalAccepted",
  REMOVE_CIRCLE_PROPOSAL_REJECTED = "removeCircleProposalRejected",
  REMOVE_CIRCLE_PROPOSAL_COMPLETED = "removeCircleProposalCompleted",

  // Survey proposal related events
  SURVEY_CREATED = "surveyCreated",
  SURVEY_REJECTED = "surveyRejected",
  SURVEY_ACCEPTED = "surveyAccepted",

  // Funding request related event
  FUNDING_REQUEST_CREATED = "fundingRequestCreated",
  FUNDING_REQUEST_REJECTED = "fundingRequestRejected",
  FUNDING_REQUEST_ACCEPTED = "fundingRequestAccepted",
  FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS = "fundingRequestAcceptedInsufficientFunds",

  FUNDING_REQUEST_INVOICES_UPLOADED = "fundingRequestInvoicesUploaded",
  FUNDING_REQUEST_INVOICES_NOT_UPLOADED = "fundingRequestInvoicesNotUploaded",
  FUNDING_REQUEST_TRUSTEE_APPROVED = "fundingRequestTrusteeApproved",
  FUNDING_REQUEST_TRUSTEE_REJECTED = "fundingRequestTrusteeRejected",

  FUNDING_REQUEST_TRANSFER_COMPLETED = "proposerFundingRequestTransferCompleted",

  // PayMe Payout related events
  PAYME_SELLER_VALIDATION_APPROVED = "paymeSellerValidationApproved",
  PAYME_SELLER_VALIDATION_WARNING = "paymeSellerValidationWarning",
  PAYME_SELLER_VALIDATION_REJECTED = "paymeSellerValidationRejected",

  PROCESS_VOTE = "processVote",

  // Payment related events
  PAYMENT_CREATED = "paymentCreated",
  PAYMENT_CONFIRMED = "paymentConfirmed",
  PAYMENT_UPDATED = "paymentConfirmed",
  PAYMENT_FAILED = "paymentFailed",
  PAYMENT_PAID = "paymentPaid",

  // Card related events
  CARD_CREATED = "cardCreated",

  COMMON_FEED_ITEM_LINKED = "commonFeedItemLinked",

  // Messaging related events
  DISCUSSION_CREATED = "discussionCreated",
  MESSAGE_CREATED = "messageCreated",

  // Subscriptions
  SUBSCRIPTION_CREATED = "subscriptionCreated",
  SUBSCRIPTION_PAYMENT_CREATED = "subscriptionPaymentCreated",
  SUBSCRIPTION_PAYMENT_FAILED = "subscriptionPaymentFailed",
  SUBSCRIPTION_PAYMENT_CONFIRMED = "subscriptionPaymentConfirmed",
  SUBSCRIPTION_PAYMENT_STUCK = "subscriptionPaymentStuck",
  SUBSCRIPTION_CANCELED_BY_USER = "subscriptionCanceledByUser",
  SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE = "subscriptionCanceledByPaymentFailure",
  SUBSCRIPTION_UPDATED = "subscriptionUpdated",

  // Membership
  MEMBERSHIP_REVOKED = "membershipRevoked",

  //moderation
  DISCUSSION_MESSAGE_REPORTED = "discussionMessageReported",
  PROPOSAL_REPORTED = "proposalReported",
  DISCUSSION_REPORTED = "discussionReported",

  //deletion
  DISCUSSION_DELETED = "discussionDeleted",
  DISCUSSION_MESSAGE_DELETED = "discussionMessageDeleted",
  PROPOSAL_DELETED = "proposalDeleted",
  COMMON_FEED_ITEM_DELETED = "commonFeedItemFeleted",

  USER_COMPLETED_SUPPORTERS_FLOW = "userCompletedSupportersFlow",

  PROJECT_CREATED = "projectCreated",

  CIRCLE_INVITATION_CREATED = "circleInvitationCreated",
  CIRCLE_INVITATION_ACCEPTED = "circleInvitationAccepted",
  CIRCLE_INVITATION_DECLINED = "circleInvitationDeclined",
  CIRCLE_INVITATION_EXPIRED = "circleInvitationExpired",

  COMMON_INVITATION_CREATED = "commonInvitationCreated",
  COMMON_INVITATION_ACCEPTED = "commonInvitationAccepted",
  COMMON_INVITATION_DECLINED = "commonInvitationDeclined",
  COMMON_INVITATION_EXPIRED = "commonInvitationExpired",

  NEW_FEED_ITEM_CREATED = "newFeedItemCreated",

  NOTION_PAGE_CREATED = "notionPageCreated",
  NOTION_PAGE_UPDATED = "notionPageUpdated",

  CHAT_MESSAGE_CREATED = "chatMessageCreated",

  USER_FOLLOWED_FEED_ITEM = "userFollowedFeedItem",
  USER_UNFOLLOWED_FEED_ITEM = "userUnfollowedFeedItem",
  USER_ADDED_TO_CHAT_CHANNEL = "userAddedToChatChannel",
  USER_REMOVED_FROM_CHAT_CHANNEL = "userRemovedFromChatChannel",
}
