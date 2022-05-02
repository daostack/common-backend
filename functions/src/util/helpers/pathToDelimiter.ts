

export const pathToDelimiter = (obj): { [key in string]: unknown }[] => {
    const isObject = (val) => val && typeof val === 'object' && !Array.isArray(val);

    const addDelimiter = (a, b) => a ? `${a}.${b}` : b;

    const paths = (obj = {}, head = '') => {
        return Object.entries(obj)
            .reduce((product: string, [key, value]) => {

                const fullPath = addDelimiter(head, key)

                return isObject(value) ? product.concat(paths(value, fullPath)) : [{ [product.concat(fullPath)]: value }]
            }, []);
    }

    return paths(obj);
}

