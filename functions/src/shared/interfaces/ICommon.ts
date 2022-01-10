import { IBaseEntity } from './IBaseEntity';
import { ICommonMember } from './ICommonMember';
import { ICommonRule } from './ICommonRule';
import { ICommonLink } from './ICommonLink';
import { ICommonMetadata } from './ICommonMetadata';

import { CommonRegister } from '../types/CommonRegister';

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
     * Reserved amount (in cents) that is due to leave the common
     * until the process of payout is completed
     */
    pendingBalance: number;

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
    register: CommonRegister;
}
