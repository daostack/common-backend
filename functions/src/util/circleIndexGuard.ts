import { CircleIndex } from "../shared/interfaces";
import { CommonError } from "./errors";

export const circleIndexGuard = (n: number | string) => {
  const castedN = Number(n);

  if (castedN < 0 || castedN > 31)
    throw new CommonError("Circle index (n < 0 || n > 31) validation failed", {
      n,
      castedN,
    });

  return castedN as CircleIndex;
};
