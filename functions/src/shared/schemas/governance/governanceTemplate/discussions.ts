import { object } from "yup";
import { circleIndex } from "./proposals";

export const discussions = object({
  defaultVisibility: circleIndex.optional(),
}).noUnknown(true);
