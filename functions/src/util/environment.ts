import { ENVIRONMENTS } from "../shared/enums/ENVIRONMENTS";

export const isTest = process.env.NODE_ENV === ENVIRONMENTS.TEST;