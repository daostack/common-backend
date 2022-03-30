import { IProposal } from '../../../shared/interfaces/proposals/IProposal';

/**
 * Checks if the current proposal is in it's quiet ending period
 *
 * @param proposal
 */
export const isInQuietEnding = (proposal: IProposal): boolean => {
  const now = new Date();
  const expiration = new Date(now.getTime() + (proposal.countdownPeriod * 1000));
  const quietEndingStart = new Date(expiration.getTime() - (proposal.quietEndingPeriod * 1000));

  return (now < expiration) && (now > quietEndingStart);
};
