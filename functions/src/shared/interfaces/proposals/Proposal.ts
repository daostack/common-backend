import { AssignCircle } from '../governance/proposals/AssignCircle';
import { FundsAllocation } from '../governance/proposals/FundsAllocation';
import { FundsRequest } from '../governance/proposals/FundsRequest';
import { MemberAdmittance } from '../governance/proposals/MemberAdmittance';
import { RemoveCircle } from '../governance/proposals/RemoveCircle';
import { Survey } from '../governance/proposals/Survey';

export type Proposal =
    MemberAdmittance |
    FundsRequest |
    FundsAllocation |
    AssignCircle |
    RemoveCircle |
    Survey;
