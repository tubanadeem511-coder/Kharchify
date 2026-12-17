export const DEFAULT_CURRENCY = 'PKR'

const pkrFormatter = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: DEFAULT_CURRENCY,
})

export function formatCurrency(amount: number): string {
  return pkrFormatter.format(amount)
}
