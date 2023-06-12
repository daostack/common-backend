import { Circles } from "../../shared/interfaces";
import { circleIndexGuard } from "../circleIndexGuard";
import { CommonError } from "../errors";

function findGovCircleWithIndex(govCircles: Circles, circleId: string) {
  const circle = Object.entries(govCircles).find(([_index, circle]) => {
    if (circle.id === circleId) {
      return true;
    }
  });

  if (!circle)
    throw new CommonError("(findGovCircleWithIndex) Circle not found", {
      govCircles,
      circleId,
    });
  else
    return {
      circle: circle[1],
      circleIndex: circleIndexGuard(Number(circle[0])),
    };
}

export { findGovCircleWithIndex };
