import {
  Transaction,
  CollectionReference,
  Query,
} from "firebase-admin/firestore";
import { RecursivePartialArrayed } from "../../shared/utils";
import { pathToDelimiter } from "../helpers";
import { CommonError } from "../errors";
import { isArray } from "lodash";

/**
 * Since firestore allows where queries only as dot notation for complex nested objects,
 * and the "where" doesn't allow a typed query, this function recieves the object and after TS validation
 * according to the generic, it transform the object into a compound where query.
 * 
 * example for query argument:
 * 
    const nestedExample = {
        type: "PROPOSALS.FUNDS_ALLOCATION",
        data:
        {
            args:
                { title: "test" }
        }
    }

  * after transformation:
    
    [
        { type: 'PROPOSALS.FUNDS_ALLOCATION' },
        { 'data.args.title': 'test' }
    ]
    
 * @param collection A given collection to run the query on
 * @param query Recieves a generic object that represents the query in object orianted form
 * @param options sorting
 * @returns the result
 */

interface QueryOptions {
  first?: number;
  last?: number;
  after?: number;
  transaction?: Transaction;
}

export const genericWhereQuery = <T>(
  collection: CollectionReference<T>,
  query: RecursivePartialArrayed<T>,
  options: QueryOptions = {}
): Query<T> => {
  const formattedQueries = pathToDelimiter(query);

  let compoundQuery: Query<T> = collection;

  Object.entries(formattedQueries).forEach(([key, value]) => {
    if (isArray(value)) {
      if (value.length === 0) {
        return;
      }
      compoundQuery = compoundQuery.where(key, "in", value);
    } else compoundQuery = compoundQuery.where(key, "==", value);
  });

  // Sorting and paging

  const { first, last, after } = options;

  if (first || last) {
    if (first && last)
      throw new CommonError(
        "Only first or only last can be selected, not both!"
      );

    if (first)
      compoundQuery = compoundQuery.orderBy("createdAt", "asc").limit(first);

    if (last)
      compoundQuery = compoundQuery.orderBy("createdAt", "desc").limit(last);

    if (after) compoundQuery = compoundQuery.offset(after);
  } else if (after)
    throw new CommonError("`after` specified but not `first` or `last`");

  return compoundQuery;
};

export const genericWhere = async <T>(
  collection: CollectionReference<T>,
  query: RecursivePartialArrayed<T>,
  options: QueryOptions = {}
): Promise<T[]> => {
  const { transaction } = options;
  const compoundQuery = genericWhereQuery(collection, query, options);

  if (transaction)
    return (await transaction.get(compoundQuery)).docs.map((doc) => doc.data());
  return (await compoundQuery.get()).docs.map((doc) => doc.data());
};
