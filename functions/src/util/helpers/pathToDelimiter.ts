
export const pathToDelimiter = (obj: Record<string, unknown>) => {
    const newObj: Record<string, unknown> = {}

    const isObject = (val: unknown): boolean =>
        !!val && typeof val === 'object' && !Array.isArray(val);

    const addDelimiter = (a: string | undefined, b: string) =>
        a ? `${a}.${b}` : b;

    const paths = (obj: Record<string, unknown>, head = ''): string[] => {
        return Object.entries(obj)
            .reduce((product, [key, value]) => {
                const fullPath = addDelimiter(head, key)

                if (isObject(value)) {
                    return product.concat(paths(value as Record<string, unknown>, fullPath))
                } else {
                    newObj[fullPath] = value
                    return product.concat(fullPath)
                }

            }, [] as string[]);
    }

    paths(obj);

    return newObj
}