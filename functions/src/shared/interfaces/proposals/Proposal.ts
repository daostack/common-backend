import { FundsAllocation } from '../governance/proposals/FundsAllocation';
import { FundsRequest } from '../governance/proposals/FundsRequest';
import { MemberAdmittance } from '../governance/proposals/MemberAdmittance';

export type Proposal = MemberAdmittance | FundsRequest | FundsAllocation;
