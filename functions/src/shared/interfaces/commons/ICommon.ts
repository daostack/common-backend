import { IBaseEntity } from '../IBaseEntity';
import { ICommonMember } from './ICommonMember';
import { ICommonRule } from './ICommonRule';
import { ICommonLink } from './ICommonLink';
import { ICommonMetadata } from './ICommonMetadata';

import { COMMON_REGISTERED } from '../../enums/COMMON_REGISTERED';

export interface ICommon extends IBaseEntity {
    /**
     * The name of the common showed in the app and
     * other places (email, notification etc.)
     */
    name: string;

    /**
     * The URL of the image, used as header for
     * the common profile page
     */
    image: string;

    /**
     * The currently available funds of
     * the common in cents
     */
    balance: number;

    /**
     * Reserved amount that is due to leave the common
     * until the process of payout is completed
     */
    reservedBalance: number;

    /**
     * The total amount of funds that the
     * common has raised to date in cents
     */
    raised: number;

    /**
     * List of all users, that are members of this common
     */
    members: ICommonMember[];

    /**
     * List of the rules, that a member must agree
     * to be a part if the common
     */
    rules: ICommonRule[];

    /**
     * List of links, that the common provided
     */
    links: ICommonLink[];

    /**
     * The common metadata properties
     */
    metadata: ICommonMetadata;

    /**
     * The whitelisting status of the common
     */
    register: COMMON_REGISTERED;

    /**
     * if the common is active:
     * less than 2 members
     * balance is 0
     * new commons will be considered as active (true),
     * according to product requirments we'll mark them as inactive
     */
    active: boolean;

    /**
     * Number of proposals in common
     */
    proposalCount: number;

    /**
     * Number of discussions in common
     */
    discussionCount: number;

    /**
     * Number of messages in all the discussions of the common
     */
    messageCount: number;

    /**
     * Score of common for prioritization purposes
     */
    score: number;
}
