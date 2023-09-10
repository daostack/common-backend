import {
  executeIncrementMemberStreamsCountsTransaction,
  getMembershipsWithProjectFeedObject,
} from "../../commons/business/incrementMemberStreamCounts";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { db } from "../../settings";
import { EVENT_TYPES } from "../../shared/enums";
import { DeleteCommon, IEvent } from "../../shared/interfaces";
import { DbOperationType } from "../../util";
import { proposalsDb } from "../db/proposals";

export const onDeleteCommonProposalCompleted = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_COMPLETED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  const proposal = (await proposalsDb.get(proposalId, true)) as DeleteCommon;
  const commonId = proposal.data.args.commonId;
  await Promise.all([decrementStreamCountForUsersOnCommonDelete(commonId)]);
};

const decrementStreamCountForUsersOnCommonDelete = async (commonId: string) => {
  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      type: DbOperationType.Transaction,
      transaction,
    } as const;
    const commonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId,
      },
      true,
      dbConfig
    );

    const membersWithMemberships = await Promise.all(
      commonMembers.map(async (member) => {
        const memberships = await getMembershipsWithProjectFeedObject(
          {
            member,
            commonId,
          },
          {
            type: DbOperationType.Transaction,
            transaction,
          }
        );

        return {
          member,
          memberships,
        };
      })
    );

    await Promise.all(
      membersWithMemberships.map(async ({ member, memberships }) => {
        const incrementArgs = Object.entries(
          member.unreadCountByStream || {}
        ).reduce(
          (acc, [streamId, unreadCount]) => {
            const streamIncrement = unreadCount > 0 ? -1 : 0;
            return {
              streamUnreadIncrement:
                acc.streamUnreadIncrement + streamIncrement,
              messageUnreadCountIncrementForStreams: {
                ...acc.messageUnreadCountIncrementForStreams,
                [streamId]: -1 * unreadCount,
              },
            };
          },
          {
            messageUnreadCountIncrementForStreams: {},
            streamUnreadIncrement: 0,
          }
        );

        await executeIncrementMemberStreamsCountsTransaction(
          {
            memberships,
            commonId,
            ...incrementArgs,
          },
          transaction
        );
      })
    );
  });
};
