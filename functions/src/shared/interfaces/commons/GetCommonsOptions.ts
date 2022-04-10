import { COMMON_STATE } from "../../enums/COMMON_STATE";

export interface GetCommonsOptions {
    commonId?: string;

    /**
     * Get the last {number} of elements sorted
     * by createdAt date
     */
    last?: number;

    /**
     * Get the first {number} of elements sorted
     * by createdAt date
     */
    first?: number;

    /**
     * If sorting skip {number} elements
     */
    after?: number;

    state?: COMMON_STATE;
}
