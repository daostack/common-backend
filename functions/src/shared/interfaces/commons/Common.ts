import { IBaseEntity } from '../IBaseEntity';
import { CommonMember } from './CommonMember';
import { CommonLink } from './CommonLink';
import { CommonMetadata } from './CommonMetadata';
import { COMMON_STATE } from '../../enums/COMMON_STATE';
import { COMMON_REGISTERED } from '../../enums/COMMON_REGISTERED';
import { firestore } from 'firebase-admin';


export interface Common extends IBaseEntity {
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
     * List of links, that the common provided
     */
    links: CommonLink[];

    /**
     * The common metadata properties
     */
    metadata: CommonMetadata;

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
     * The whitelisting status of the common
     */
    register: COMMON_REGISTERED;

    /**
     * Subcollection of users, since a collection cant exist and be empty, it might be null until members are added.
     */
    members: firestore.CollectionReference<CommonMember> | null;

    state: COMMON_STATE;
}
