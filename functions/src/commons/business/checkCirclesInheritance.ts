import { governanceDb } from "../../governance/db";
import { Circle, Common, Governance } from "../../shared/interfaces";
import { isDefined } from "../../util";
import { CommonsCollection } from "../db/common/CommonsCollection";

export async function checkCirclesInheritance({
  members,
  common: _common,
  governance: _governance,
}: {
  members: {
    circleIdsBefore: string[];
    circleIdsAfter: string[];
    id: string;
  }[];
  common: Common;
  governance: Governance;
}) {
  const commons = (
    await CommonsCollection.where(
      "rootCommonId",
      "==",
      _common.rootCommonId ?? _common.id
    ).get()
  ).docs.map((doc) => doc.data());

  const governances = (
    await Promise.all(
      commons.map((common) =>
        governanceDb.get(
          common.governanceId
            ? { governanceId: common.governanceId }
            : { commonId: common.id },
          false
        )
      )
    )
  ).filter(isDefined);

  const membersData = (
    await Promise.all(
      members.map(async (member) => {
        const { circleIdsBefore, circleIdsAfter } = member;
        const didCircleIdsChange =
          circleIdsBefore.length !== circleIdsAfter.length ||
          circleIdsBefore.some((id) => !circleIdsAfter.includes(id)) ||
          circleIdsAfter.some((id) => !circleIdsBefore.includes(id));

        if (!didCircleIdsChange) return undefined;

        const circleIdsBeforeAfterSet = new Set([
          ...circleIdsBefore,
          ...circleIdsAfter,
        ]);

        if (!_governance || !_common) return;

        const circlesAdded: Circle[] = [];
        const circlesRemoved: Circle[] = [];

        for (const circleId of circleIdsBeforeAfterSet.values()) {
          const circle = Object.values(_governance.circles).find(
            (circle) => circle.id === circleId
          );
          if (!circle || circle.accessLevel === "inherit") continue;

          if (
            circleIdsBefore.includes(circleId) &&
            !circleIdsAfter.includes(circleId)
          ) {
            circlesRemoved.push(circle);
          } else if (
            !circleIdsBefore.includes(circleId) &&
            circleIdsAfter.includes(circleId)
          ) {
            circlesAdded.push(circle);
          }
        }

        const circlesToInherit = circlesAdded.flatMap((circle) => {
          return governances.flatMap((governance) => {
            return Object.values(governance.circles).flatMap((c) => {
              console.log(
                governance.id,
                c.accessLevel === "inherit" && c.inheritGovernanceId,
                circle.id,
                c.id
              );

              if (
                c.accessLevel === "inherit" &&
                c.inheritGovernanceId === _governance.id &&
                c.id === circle.id
              ) {
                const common = commons.find(
                  (c) => c.id === governance.commonId
                );
                if (!isDefined(common)) return [];
                return { circleId: circle.id, governance, common };
              }
              return [];
            });
          });
        });

        const circlesToUninherit = circlesRemoved.flatMap((circle) => {
          return governances.flatMap((governance) => {
            return Object.values(governance.circles).flatMap((c) => {
              if (
                c.accessLevel === "inherit" &&
                c.inheritGovernanceId === _governance.id &&
                c.id === circle.id
              ) {
                const common = commons.find(
                  (c) => c.id === governance.commonId
                );
                if (!isDefined(common)) return [];
                return { circleId: circle.id, governance, common };
              }
              return [];
            });
          });
        });

        const data: Record<
          string,
          {
            governance: Governance;
            common: Common;
            circleIdsAdded: string[];
            circleIdsRemoved: string[];
            memberId: string;
          }
        > = {};

        for (const { circleId, governance, common } of circlesToInherit) {
          if (!data[governance.id]) {
            data[governance.id] = {
              governance,
              common,
              circleIdsAdded: [],
              circleIdsRemoved: [],
              memberId: member.id,
            };
          }
          data[governance.id].circleIdsAdded.push(circleId);
        }

        for (const { circleId, governance, common } of circlesToUninherit) {
          if (!data[governance.id]) {
            data[governance.id] = {
              governance,
              common,
              circleIdsAdded: [],
              circleIdsRemoved: [],
              memberId: member.id,
            };
          }
          data[governance.id].circleIdsRemoved.push(circleId);
        }

        return data;
      })
    )
  ).filter(isDefined);

  return membersData;
}
