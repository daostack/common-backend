import { BaseEntity } from "../BaseEntity";
import { COMMON_STATE, COMMON_REGISTERED } from "../../enums";
import { Link, Price, PinnedFeedItem } from "../../schemas";
import { Timestamp, UpdateData } from "firebase-admin/firestore";

/**
 * contains a "members" subcollection
 */
export interface Common extends BaseEntity {
  /**
   * The name of the common showed in the app and
   * other places (email, notification etc.)
   */
  name: string;

  byline: string;

  description: string;

  /**
   * The URL of the image, used as header for
   * the common profile page
   */
  image?: string;

  links: Link[];

  gallery: Link[];

  tags: string[];

  video: Link | null;

  /**
   * Will this common appear in the search results page
   */
  searchable: boolean;

  /**
   * The currently available funds of
   */
  balance: Price;

  /**
   * Reserved amount that is due to leave the common
   * until the process of payout is completed
   */
  reservedBalance: Price;

  /**
   * The total amount of funds that the
   * common has raised to date in cents
   */
  raised: Price;

  /**
   * Number of proposals in common
   */
  proposalCount: number;

  /**
   * Number of discussions in common
   */
  discussionCount: number;

  /**
   * Number of messages in all the discussions of the common
   */
  messageCount: number;

  memberCount: number;

  /**
   * The whitelisting status of the common
   */
  register: COMMON_REGISTERED;

  governanceId: string | null;

  readonly founderId: string;

  state: COMMON_STATE;
  /**
   * Score of common for prioritization purposes
   */
  score: number;

  directParent: {
    commonId: string;
    circleId: string;
  } | null;

  governanceDocumentUrl?: string;

  pinnedFeedItems?: PinnedFeedItem[];

  hasPublicItems: boolean;

  rootCommonId?: string;

  lastActivity?: Timestamp;

  spaceType: "database" | "regular";

  listVisibility?: "members" | "public";

  notion?: {
    databaseId: string;
    title: string;
  };
}

export type CommonUpdate = UpdateData<
  Omit<Common, keyof BaseEntity | "founderId">
>;
