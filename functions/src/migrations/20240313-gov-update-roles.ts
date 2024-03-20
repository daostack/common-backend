import { commonsDb } from "../commons/db/common";
import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { CommonMembersSubcollection } from "../commons/db/commonMembers/CommonMembersSubcollection";
import { discussionCollection } from "../discussion/db/discussion/discussionCollection";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { FeedObjectTypes, Governance } from "../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  runManagerTransactionBatch,
  setOperation,
  updateOperation,
  whereOperation,
} from "../util";
import pLimit from "p-limit";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  // await fs.promises.writeFile(
  //   "./governances.json",
  //   JSON.stringify(
  //     governanceDocs.map((doc) => doc.data()),
  //     null,
  //     2
  //   )
  // );

  const limit = pLimit(5);

  await Promise.all(
    governanceDocs.map((governanceDoc) =>
      limit(async () => {
        const governance = governanceDoc.data() as Governance;
        const common = await commonsDb.get(governance.commonId, false);
        if (!common?.directParent || !common.rootCommonId) return;
        let rootGovernance = governanceDocs
          .find((doc) => doc.data().commonId === common.rootCommonId)
          ?.data() as Governance;
        if (!rootGovernance) {
          throw new Error("Root governance not found");
        }

        if (governance.circles[0]?.accessLevel === "inherit") {
          return;
        }

        const prevBaseCircleId = governance.circles[0]?.id;
        const nextBaseCircleId = rootGovernance.circles[0]?.id;

        if (!prevBaseCircleId || !nextBaseCircleId) {
          return;
        }

        await runManagerTransactionBatch(async (manager) => {
          const dbConfig: DbOperationConfig = {
            type: DbOperationType.TransactionManager,
            manager,
          };

          const circlesUpdate = {
            ...{
              0: {
                accessLevel: "inherit",
                inheritGovernanceId: rootGovernance.id,
                id: nextBaseCircleId,
              },
            },
          };

          console.log("Set governance", { circles: circlesUpdate });
          await setOperation(
            dbConfig,
            governanceDoc.ref,
            {
              circles: circlesUpdate,
            },
            { merge: true }
          );

          const members = await CommonMembersSubcollectionDb.getMany(
            { commonId: governance.commonId },
            false
          );
          await Promise.all(
            members.map(async (member) => {
              if (!member.circleIds.some((id) => id === prevBaseCircleId)) {
                return;
              }
              const newCircleIds = member.circleIds.map((id) => {
                return id === prevBaseCircleId ? nextBaseCircleId : id;
              });

              console.log("Set member circleIds", {
                id: member.id,
                circleIds: newCircleIds,
              });

              await updateOperation(
                dbConfig,
                CommonMembersSubcollection(governance.commonId).doc(member.id),
                {
                  circleIds: newCircleIds,
                }
              );
            })
          );

          const feedOjectDocs = (
            await whereOperation(
              dbConfig,
              CommonFeedSubcollection(governance.commonId)
            )
          ).docs;

          await Promise.all(
            feedOjectDocs.map(async (feedObjectDoc) => {
              const feedObject = feedObjectDoc.data();
              if (
                feedObject.circleVisibility.some(
                  (id) => id === prevBaseCircleId
                )
              ) {
                const newCircleVisibility = feedObject.circleVisibility.map(
                  (id) => (id === prevBaseCircleId ? nextBaseCircleId : id)
                );
                console.log("Set feed object visibility", {
                  id: feedObjectDoc.id,
                  circleIds: newCircleVisibility,
                });
                await updateOperation(dbConfig, feedObjectDoc.ref, {
                  circleVisibility: newCircleVisibility,
                });
              }

              let discussionId: string;
              if (feedObject.data.type === FeedObjectTypes.Discussion) {
                discussionId = feedObject.data.id;
              } else if (feedObject.data.discussionId) {
                discussionId = feedObject.data.discussionId;
              } else {
                return;
              }

              const discussionDoc = await getOperation(
                dbConfig,
                discussionCollection.doc(discussionId)
              );
              const discussion = discussionDoc.data();
              if (!discussion) {
                return;
              }

              const discussionVisibility =
                discussion.circleVisibilityByCommon?.[governance.commonId];
              if (
                discussionVisibility &&
                discussionVisibility.some((id) => id === prevBaseCircleId)
              ) {
                const newDiscussionVisibility = discussionVisibility.map(
                  (id) => (id === prevBaseCircleId ? nextBaseCircleId : id)
                );

                console.log("Set discussion visibility", {
                  id: discussion.id,
                  [`circleVisibilityByCommon.${governance.commonId}`]:
                    newDiscussionVisibility,
                });
                // @ts-expect-error field not typed
                await updateOperation(dbConfig, discussionDoc.ref, {
                  [`circleVisibilityByCommon.${governance.commonId}`]:
                    newDiscussionVisibility,
                });
              }
            })
          );
        });
      })
    )
  );
};

(async () => await migration())();
