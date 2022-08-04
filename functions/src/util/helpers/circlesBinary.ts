import { CommonError } from "../errors";

export const generateCirclesBinaryNumber = (circles: number[]) => {

    if (circles.length > 32) throw new CommonError("bad circle array", circles)

    let binary = '';

    for (let i = 0; i < 32; i++) {
        if (!isNaN(circles[i])) binary = binary + '1'
        else binary = binary + 0
    }

    return parseInt(binary, 2)
}

export const numberToBinary = (n: number) => {
    const padding = '0'.repeat(Math.clz32(n));
    return padding + (n >>> 0).toString(2)
}
