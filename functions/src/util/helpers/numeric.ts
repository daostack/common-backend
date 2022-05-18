const isNumeric = (n) => {
    return !isNaN(parseFloat(n)) && isFinite(n);
}
  
const num = (s) => {
    if (isNumeric(s)) return Number(s)
    return 0
}

export { num, isNumeric }
