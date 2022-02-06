export interface IGetUsersOptions {
    /**
     * Get the users for the ids. If the ID is not found no error will be thrown!
     */
    ids?: string[];
  
    /**
     * Get the last {number} of elements sorted
     * by createdAt date
     */
    last?: number;
  
    /**
     * Get the first {number} of elements sorted
     * by createdAt date
     */
    first?: number;
  
    /**
     * If sorting skip {number} elements
     */
    after?: number;
  
    sortByAsc?: string;
    sortByDesc?: string;
}
