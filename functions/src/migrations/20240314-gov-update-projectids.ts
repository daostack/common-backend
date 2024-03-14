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
  updateOperation,
  whereOperation,
} from "../util";
import pLimit from "p-limit";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  const limit = pLimit(5);

  await Promise.all(
    governanceDocs.map((governanceDoc) =>
      limit(async () => {
        const governance = governanceDoc.data() as Governance;

        const projectCircleIds = Object.values(governance.circles).flatMap(
          (circle) => {
            if ((circle as any).type === "project") {
              return circle.id;
            }
          }
        );

        if (projectCircleIds.length === 0) {
          return;
        }

        const newCircles = Object.entries(governance.circles).reduce(
          (acc, [key, circle]) => {
            if (!projectCircleIds.includes(circle.id)) {
              return {
                ...acc,
                [key]: circle,
              };
            }
            return acc;
          },
          {}
        );
        await runManagerTransactionBatch(async (manager) => {
          const dbConfig: DbOperationConfig = {
            type: DbOperationType.TransactionManager,
            manager,
          };

          console.log("Update governance", { circles: newCircles });
          await updateOperation(dbConfig, governanceDoc.ref, {
            circles: newCircles,
          });

          const members = await CommonMembersSubcollectionDb.getMany(
            { commonId: governance.commonId },
            false
          );
          await Promise.all(
            members.map(async (member) => {
              const newCircleIds = member.circleIds.filter(
                (id) => !projectCircleIds.includes(id)
              );

              if (newCircleIds.length === member.circleIds.length) {
                return;
              }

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

              const newCircleVisibility: string[] = [];
              for (const id of feedObject.circleVisibility) {
                if (projectCircleIds.includes(id)) {
                  const project = await commonsDb.getSubcommonByCircleId(
                    governance.commonId,
                    id,
                    true
                  );
                  const projectGovernanceDoc = governanceDocs.find(
                    (doc) => doc.data()?.commonId === project.id
                  );
                  if (!projectGovernanceDoc) {
                    throw new Error("Project governance not found");
                  }
                  const projectGovernance =
                    projectGovernanceDoc.data() as Governance;
                  if (projectGovernance.circles[0]?.accessLevel === "inherit") {
                    newCircleVisibility.push(projectGovernance.circles[0].id);
                  }
                } else {
                  newCircleVisibility.push(id);
                }
              }

              const hasDiffVisibility = newCircleVisibility.some(
                (id) => !feedObject.circleVisibility.includes(id)
              );
              if (hasDiffVisibility) {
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

              if (hasDiffVisibility) {
                console.log("Set discussion visibility", {
                  id: discussion.id,
                  [`circleVisibilityByCommon.${governance.commonId}`]:
                    newCircleVisibility,
                });
                // @ts-expect-error field not typed
                await updateOperation(dbConfig, discussionDoc.ref, {
                  [`circleVisibilityByCommon.${governance.commonId}`]:
                    newCircleVisibility,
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
