import { IProposal } from "../interfaces/IProposal";
import { WithRequired } from "./WithRequired";

export type IdentifiablePartialProposal = WithRequired<
  Partial<IProposal>,
  "id"
>;
