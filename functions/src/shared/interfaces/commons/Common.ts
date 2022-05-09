import { BaseEntity } from '../BaseEntity';
import { CommonMember } from './CommonMember';
import { CommonLink } from './CommonLink';
import { COMMON_STATE } from '../../enums/COMMON_STATE';
import { COMMON_REGISTERED } from '../../enums/COMMON_REGISTERED';
import { firestore } from 'firebase-admin';


export interface Common extends BaseEntity {
    /**
     * The name of the common showed in the app and
     * other places (email, notification etc.)
     */
    name: string;

    byline: string;

    description: string;

    /**
     * The URL of the image, used as header for
     * the common profile page
     */
    image: string;

    /**
     * List of links, that the common provided
     */
    links: CommonLink[];

    /**
    * Will this common appear in the search results page
    */
    searchable: boolean;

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
     * The whitelisting status of the common
     */
    register: COMMON_REGISTERED;

    /**
     * Subcollection of users, since a collection cant exist and be empty, it might be null until members are added.
     */
    readonly members: firestore.CollectionReference<CommonMember> | null;

    readonly governanceId: string | null;

    readonly founderId: string;

    state: COMMON_STATE;
    /**
     * Score of common for prioritization purposes
     */
    score: number;
}

export type CommonUpdate = Partial<Omit<Common, keyof BaseEntity | 'founderId' | 'members'>>
