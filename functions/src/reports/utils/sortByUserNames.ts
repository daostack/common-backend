export const sortByUserNames = (
  a: Record<string, any>,
  b: Record<string, any>
) => {
  const commonA = a.user_name.toUpperCase();
  const commonB = b.user_name.toUpperCase();

  switch (true) {
    case commonA < commonB:
      return -1;
    case commonA > commonB:
      return 1;
    default:
      return 0;
  }
};
