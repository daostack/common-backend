/**
 * Security details about the payout, needed for the
 * execution of it
 */
export interface IPayoutSecurity {
    /**
     * The ID of the token (no unique globally, but unique in the payout scope)
     */
    id: number;
  
    /**
     * The token itself
     */
    token: string;
  
    /**
     * Whether the token has been redeemed successfully
     */
    redeemed: boolean;
  
    /**
     * How many times an unsuccessful redemption was made
     */
    redemptionAttempts: number;
}
