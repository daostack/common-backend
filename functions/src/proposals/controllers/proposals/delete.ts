import { Request, Response, NextFunction } from "express";
import { string } from "yup";
import { responseExecutor } from "../../../util";
import { CommonError, UnauthorizedError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import { governanceDb } from "../../../governance/db";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { getHighestCircle } from "../../../governance/business/getHighestCircle";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { CommonFeedObjectUserUniqueSubcollection } from "../../../commons/db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { db } from "../../../settings";
import { SUBCOLLECTIONS } from "../../../shared/enums";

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
        await commonFeedDb.delete(proposalId, proposal.data.args.commonId);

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
