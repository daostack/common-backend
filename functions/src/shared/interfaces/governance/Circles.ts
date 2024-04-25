import { ACTIONS, PROPOSALS } from "../../enums";

export type AllowedActions = { [key in ACTIONS]?: true };

export type AllowedProposals = {
  [PROPOSALS.FUNDS_ALLOCATION]?: true;
  [PROPOSALS.SURVEY]?: true;
  [PROPOSALS.MEMBER_ADMITTANCE]?: true;
  [PROPOSALS.DELETE_COMMON]?: true;
  [PROPOSALS.CREATE_CIRCLE]?: true;
  [PROPOSALS.ASSIGN_CIRCLE]?: Partial<Record<string, true>>;
  [PROPOSALS.REMOVE_CIRCLE]?: Partial<Record<string, true>>;
};

export type CircleIndex =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24
  | 25
  | 26
  | 27
  | 28
  | 29
  | 30
  | 31;

export type Circle = {
  name: string;
  id: string;
  allowedActions: AllowedActions;
  allowedProposals: AllowedProposals;
  hierarchy: {
    tier: number;
    exclusions: number[];
  } | null;
  derivedFrom:
    | {
        governanceId: string;
        circleId: string;
      }
    | undefined;
} & (
  | {
      accessLevel: "public" | "close" | "secret";
    }
  | {
      accessLevel: "open";
      autoJoin?: boolean;
    }
  | {
      accessLevel: "inherit";
      inheritFrom: {
        governanceId: string;
        circleId: string;
      };
    }
);

export type Circles = Partial<Record<CircleIndex, Circle>>;

export type CirclesMap = {
  bin: number;
  map: {
    [key in CircleIndex]?: string;
  };
};
