export type RecursivePartial<T> = {
    [P in keyof T]?: RecursivePartial<T[P]>;
};

export type RecursivePartialArrayed<T> = {
    [P in keyof T]?: RecursivePartial<T[P]> | RecursivePartial<T[P]>[];
};
