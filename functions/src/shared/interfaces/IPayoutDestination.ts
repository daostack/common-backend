/**
 * Details about the destination
 * of the payout
 */
export interface IPayoutDestination {
    /**
     * The ID of the destination in
     * the firebase
     */
    id: string;
  
    /**
     * The ID of the destination on
     * circle's side
     */
    circleId: string;
}
