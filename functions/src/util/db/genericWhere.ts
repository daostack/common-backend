import { firestore } from 'firebase-admin';
import { RecursivePartial } from '../../shared/utils/RecursivePartial';
import { pathToDelimiter } from '../helpers/pathToDelimiter'
import { CommonError } from '../errors/CommonError'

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
    first?: number
    last?: number
    after?: number
}

export const genericWhere = async <T>(collection: firestore.CollectionReference<T>, query: RecursivePartial<T>, options: QueryOptions = {}): Promise<T[]> => {
    const formattedQueries = pathToDelimiter(query)

    const compoundQuery = collection;

    formattedQueries.forEach(q => {
        logger.notice(q, "ju9tdfhnu9dfnhfdnhidfnihndijhndfjkhndfjihnjkdfhjkdfhdfnhijdfhn")
        const key = Object.keys(q)[0]
        compoundQuery.where(key, "==", q[key])
    });

    // Sorting and paging

    const { first, last, after } = options

    if (first || last) {
        if (first && last) throw new CommonError('Only first or only last can be selected, not both!');

        if (first)
            compoundQuery
                .orderBy('createdAt', 'asc')
                .limit(first);

        if (last)
            compoundQuery
                .orderBy('createdAt', 'desc')
                .limit(last);

        if (after)
            compoundQuery
                .offset(after);
    } else if (after) throw new CommonError('`after` specified but not `first` or `last`');

    return (await compoundQuery.get()).docs.map(doc => doc.data())
}
