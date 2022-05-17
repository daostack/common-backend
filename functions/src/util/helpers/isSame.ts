
const sortKeys = ( o : object ) => // returns new recursively sorted keys object
  Object.assign({}, ...Object
    .keys(o)   
    .sort()   
    .map(k => ({ [k]: o[k] && typeof o[k] === 'object' ? sortKeys(o[k]) : o[k] }))   
  );

const isSame = ( a: object, b: object ) => {
  let a_snap = JSON.stringify(sortKeys(a))
  let b_snap = JSON.stringify(sortKeys(b))
  if ( a_snap == b_snap ) return true
}

export { sortKeys, isSame }



