export class CurrencyAmount {
  amount: number;
  currency = '$';
  constructor(amount = 0) {
    this.amount = amount;
  }
  increment(amount: number | CurrencyAmount = 1) {
    this.amount += typeof amount === 'object' ? amount.amount : amount || 1;
  }
  toJSON() {
    return `${this.currency}${this.amount}`;
  }
}
