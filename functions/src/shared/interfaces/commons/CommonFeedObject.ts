import { BaseEntity } from "../BaseEntity";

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
    data: Record<string, unknown> & {
        type: FeedObjectTypes,
        id: string
        discussionId: string | null
    }
    circleVisibility: string[]
}

export type CommonFeedObjectUpdate = Partial<Pick<CommonFeedObject, 'circleVisibility' | 'updatedAt'>>
