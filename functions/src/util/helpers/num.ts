
const num = (s: number) => {
    if (isFinite(s)) return Number(s)
    return 0
}

export { num }
