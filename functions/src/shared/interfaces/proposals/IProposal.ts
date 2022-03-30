import { IFundingRequestProposal } from './IFundingRequestProposal';
import { IJoinRequestProposal } from './IJoinRequestProposal';

/**
 * The proposal base type. This is advanced typing that will change the
 * available fields based on the type field (witch can be either joinRequest or fundingRequest)
 */
export type IProposal = IJoinRequestProposal | IFundingRequestProposal;
