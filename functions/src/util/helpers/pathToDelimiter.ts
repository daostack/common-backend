
export const pathToDelimiter = (obj) => {
    const newObj = {}

    const isObject = val =>
        val && typeof val === 'object' && !Array.isArray(val);

    const addDelimiter = (a, b) =>
        a ? `${a}.${b}` : b;

    const paths = (obj = {}, head = '') => {
        return Object.entries(obj)
            .reduce((product, [key, value]) => {
                const fullPath = addDelimiter(head, key)

                if (isObject(value)) {
                    return product.concat(paths(value, fullPath))
                } else {
                    newObj[fullPath] = value
                    return product.concat(fullPath)
                }

            }, []);
    }

    paths(obj);

    return newObj
}