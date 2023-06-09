import { ENVIRONMENTS } from "../shared/enums";

export const isTest = process.env.NODE_ENV === ENVIRONMENTS.TEST;
