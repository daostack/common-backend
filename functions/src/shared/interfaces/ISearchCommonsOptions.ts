export interface ISearchCommonsOptions {
    search?: string;
  
    skip?: number;
  
    limit?: number;
  
    commonId?: string;
  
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
}
