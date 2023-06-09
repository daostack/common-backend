import { AssignCircle } from '../governance/proposals/AssignCircle';
import { CreateCircle } from '../governance/proposals/CreateCircle';
import { FundsAllocation } from '../governance/proposals/FundsAllocation';
import { MemberAdmittance } from '../governance/proposals/MemberAdmittance';
import { RemoveCircle } from '../governance/proposals/RemoveCircle';
import { Survey } from '../governance/proposals/Survey';
import { DeleteCommon } from '../governance/proposals/DeleteCommon';

export type Proposal =
    MemberAdmittance |
    FundsAllocation |
    AssignCircle |
    RemoveCircle |
    Survey |
    CreateCircle |
    DeleteCommon;
