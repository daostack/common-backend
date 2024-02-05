import { Request, Response, NextFunction } from "express";
import { string } from "yup";
import { createEvent, responseExecutor } from "../../../util";
import { CommonError, UnauthorizedError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import { governanceDb } from "../../../governance/db";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { getHighestCircle } from "../../../governance/business/getHighestCircle";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { CommonFeedObjectUserUniqueSubcollection } from "../../../commons/db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { db } from "../../../settings";
import { EVENT_TYPES, SUBCOLLECTIONS } from "../../../shared/enums";
import { CommonFeedSubcollection } from "../../../commons/db/commonFeed/CommonFeedSubcollection";

export const deleteProposal = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const userId = req.user.uid;

      const proposalId = string()
        .uuid()
        .required()
        .validateSync(req.params.proposalId);

      const proposal = await proposalsDb.get(proposalId, true);
      const commonId = proposal.data.args.commonId;

      if (proposal.isDeleted) {
        return true;
      }

      const governance = await governanceDb.get({ commonId }, true);

      const commonMember = await CommonMembersSubcollectionDb.get(
        {
          userId,
          commonId,
        },
        true
      );

      const leader = getHighestCircle(governance.circles);

      if (!commonMember.circleIds.includes(leader.id)) {
        throw new CommonError("You are not allowed to delete this proposal");
      }

      await proposalsDb.delete(proposalId);

      // TODO: Linked streams. Delete all linked streams when proposals can be linked
      const commonFeedObject = await commonFeedDb.get(
        { commonId, id: proposalId },
        false
      );

      if (commonFeedObject) {
        await commonFeedDb.deleteDocument(
          CommonFeedSubcollection(commonId).doc(commonFeedObject.id)
        );
        await createEvent({
          type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
          objectIds: [proposal.data.args.commonId, commonFeedObject.id],
          userId,
          data: {
            sourceAction: "delete",
          },
        });
        (
          await CommonFeedObjectUserUniqueSubcollection(commonId)
            .where("feedObjectId", "==", commonFeedObject.id)
            .get()
        ).docs.map(async (doc) => {
          (
            await db
              .collectionGroup(SUBCOLLECTIONS.Inbox)
              .where("feedItemFollow", "==", doc.id)
              .get()
          ).docs.map(async (doc) => doc.ref.delete());
          await doc.ref.delete();
        });
      }

      return true;
    },
    {
      req,
      res,
      next,
      successMessage: `Proposal deleted`,
    }
  );
};
