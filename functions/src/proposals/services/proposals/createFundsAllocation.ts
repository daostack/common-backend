import { Timestamp } from "firebase-admin/firestore";
import dayjs from "dayjs";
import {
  EVENT_TYPES,
  PROPOSALS,
  FUNDING_ALLOCATION_STATUS,
  SELLER_STATUSES,
  ACTIONS,
} from "../../../shared/enums";
import {
  createEvent,
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../../util/db";
import { ArgumentError, CommonError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import {
  FundsAllocation,
  ProposalResolutionType,
} from "../../../shared/interfaces";
import {
  ALLOCATE_FUNDS_TO,
  FundsAllocationArgs,
} from "../../../shared/schemas";
import { governanceDb } from "../../../governance/db";
import { sellerDb } from "../../../payments/db/sellers";
import { commonsDb } from "../../../commons/db/common";
import { isCommonMember } from "../../../commons/business";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { hasPermission } from "../../../users/business";
import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";

export const createFundsAllocation = async (payload: FundsAllocationArgs) => {
  const {
    commonId,
    proposerId,
    amount,
    title,
    description,
    images,
    files,
    links,
    to,
    subcommonId,
    otherMemberId,
    circleVisibility,
  } = payload;

  const governance = await governanceDb.get({ commonId }, true);

  if (governance?.proposals?.FUNDS_ALLOCATION) {
    const {
      proposals: {
        FUNDS_ALLOCATION: { global, limitations, local },
      },
    } = governance;

    if (amount.amount > 0 && to === ALLOCATE_FUNDS_TO.proposer) {
      const seller = await sellerDb.get({ userId: proposerId }, false);
      if (seller?.status == SELLER_STATUSES.REJECTED) {
        throw new CommonError(
          "cant create funding proposal since the seller is rejected",
          { payload }
        );
      }
    }

    if (
      amount.amount > 0 &&
      to === ALLOCATE_FUNDS_TO.otherMember &&
      otherMemberId
    ) {
      if (otherMemberId === proposerId)
        throw new CommonError("cant assign yourself as other member", {
          otherMemberId,
          proposerId,
        });

      await isCommonMember(commonId, otherMemberId, true);

      if (amount.amount > 0) {
        const othercommonMember = await CommonMembersSubcollectionDb.get(
          { userId: otherMemberId, commonId },
          true
        );

        if (
          !hasPermission({
            commonMember: othercommonMember,
            circles: governance.circles,
            action: ACTIONS.RECEIVE_FUNDS,
          })
        )
          throw new CommonError("User not allowed", {
            type: ACTIONS.RECEIVE_FUNDS,
            commonId: commonId,
          });

        const seller = await sellerDb.get({ userId: otherMemberId }, false);
        if (seller?.status == SELLER_STATUSES.REJECTED) {
          throw new CommonError(
            "cant create funding proposal since the seller is rejected (otherMember)",
            {
              payload,
            }
          );
        }
      }
    }

    const common = await commonsDb.get(commonId, true);

    if (to === ALLOCATE_FUNDS_TO.subcommon) {
      if (!subcommonId) throw new ArgumentError("subcommonId", { subcommonId });
      const subCommon = await commonsDb.get(subcommonId, true);
      if (subCommon.directParent?.commonId !== commonId)
        throw new CommonError("Common is not direct subcommon", {
          commonId,
          subcommonId,
        });
    } else {
      if (subcommonId)
        throw new ArgumentError(
          "subcommonId specified in non subcommon related proposal",
          { subcommonId }
        );
    }

    if (amount && common.balance < amount)
      throw new CommonError(
        "cant create funds allocation proposal with amount lower than common balance",
        {
          amount,
        }
      );

    const fundingAllocation = await runManagerTransaction(async (manager) => {
      const dbConfig: DbOperationConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      };
      return (await proposalsDb.add(
        {
          id: payload.id,
          discussionId: payload.discussionId,
          data: {
            votingExpiresOn: global.discussionDuration
              ? null
              : Timestamp.fromDate(
                  dayjs().add(global.votingDuration, "h").toDate()
                ),
            discussionExpiresOn: global.discussionDuration
              ? Timestamp.fromDate(
                  dayjs().add(global.discussionDuration, "h").toDate()
                )
              : null,
            args: {
              commonId,
              proposerId,
              amount,
              title,
              description,
              images,
              files,
              links,
              to,
              circleVisibilityByCommon: {
                [commonId]: circleVisibility,
              },
              ...(subcommonId &&
                to === ALLOCATE_FUNDS_TO.subcommon && { subcommonId }),
              ...(otherMemberId &&
                to === ALLOCATE_FUNDS_TO.otherMember && { otherMemberId }),
            },
            legal: {
              payoutDocs: [],
              payoutDocsUserComment: null,
              totalInvoicesAmount: null,
              payoutDocsRejectionReason: null,
            },
            tracker: {
              status: FUNDING_ALLOCATION_STATUS.PENDING_PROPOSAL_APPROVAL,
              invoicesNotUploadedNotificationsCounter: 0,
              trusteeApprovedAt: null,
              withdrawnAt: null,
            },
          },
          type: PROPOSALS.FUNDS_ALLOCATION,
          global,
          local,
          limitations,
          resolutionType: ProposalResolutionType.WAIT_FOR_EXPIRATION,
        },
        dbConfig
      )) as FundsAllocation;
    });

    await createEvent({
      userId: proposerId,
      objectId: fundingAllocation.id,
      type: EVENT_TYPES.FUNDING_REQUEST_CREATED,
    });

    await createCommonFeedObject({
      type: EVENT_TYPES.FUNDING_REQUEST_CREATED,
      objectId: fundingAllocation.id,
    });

    return fundingAllocation;
  } else {
    throw new CommonError("Governance definition not found", { payload });
  }
};
