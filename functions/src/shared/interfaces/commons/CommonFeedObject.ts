import { BaseEntity } from "../BaseEntity";
import { Timestamp } from 'firebase-admin/firestore';

export enum FeedObjectTypes {
    Proposal = 'Proposal',
    Discussion = 'Discussion',
    PayIn = 'PayIn',
    ProjectCreation = 'ProjectCreation',
    JoinCommon = 'JoinCommon',
    JoinProjectInCommon = 'JoinProjectInCommon',
}

export interface CommonFeedObject extends BaseEntity {
    userId: string
    createdAt: Timestamp
    data: {
        type: FeedObjectTypes,
        id: string
    }
    circleVisibility: string[]
}

export type CommonFeedObjectUpdate = Pick<CommonFeedObject, 'circleVisibility'>
