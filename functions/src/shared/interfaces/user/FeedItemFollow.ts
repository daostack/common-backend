import { BaseEntity } from '../BaseEntity';
import { FeedObjectTypes } from '../commons/CommonFeedObject';

export interface FeedItemFollow extends BaseEntity {
    type: FeedObjectTypes;
    userId: string;
    emailSubscribed: boolean;
    pushSubscribed: boolean;
}