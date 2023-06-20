import { InferType } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";

export const surveyArgs = basicArgsProposal.shape({});

export type SurveyArgs = InferType<typeof surveyArgs>;
