export const sortByCommonNames = (a: Record<string, any>, b: Record<string, any>) => {
    if (a === null || b === null) return -1;

    const commonA = a.common_name.toUpperCase();
    const commonB = b.common_name.toUpperCase();

    switch (true) {
        case (commonA < commonB): return -1;
        case (commonA > commonB): return 1;
        default: return 0;
    }
};
