//TODO add missing data to the templates in the future

export const getFundingRequestAcceptedTemplate = (country: string, amount: number): string => {
  return amount ? 'userFundingRequestAcceptedIsraeli' : 'userFundingRequestAcceptedZeroAmount';
  /*if (amount) {
    return !country
      ? 'userFundingRequestAcceptedUnknown'
      : (country === 'IL'
        ? 'userFundingRequestAcceptedIsraeli'
        : 'userFundingRequestAcceptedForeign');
  }
  return 'userFundingRequestAcceptedZeroAmount';*/
};