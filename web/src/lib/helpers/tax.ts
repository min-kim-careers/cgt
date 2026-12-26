import type { CGTRow, TaxYearRow } from '$lib/types'

// From 1 July 2027 indexation and a minimum tax replace the 50% discount.
const FIRST_UNSUPPORTED_YEAR = 2028

const round = (n: number) => Math.round(n * 100) / 100

// The Australian financial year runs from July to June and is named by the year it ends in.
function financialYearEnd(d: Date): number {
	return d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear()
}

export function taxByYear(rows: CGTRow[]): TaxYearRow[] {
	const totals = new Map<number, { discountable: number; other: number; loss: number }>()
	for (const r of rows) {
		const year = financialYearEnd(r.trade_date)
		const t = totals.get(year) ?? { discountable: 0, other: 0, loss: 0 }
		t.discountable += r.discountable_gain
		t.other += r.other_gain
		t.loss += r.loss
		totals.set(year, t)
	}

	let carried = 0
	return [...totals.entries()]
		.sort(([a], [b]) => a - b)
		.map(([year, t]) => {
			const label = `${year - 1}-${String(year).slice(-2)}`
			const gains = round(t.discountable + t.other)
			if (year >= FIRST_UNSUPPORTED_YEAR) {
				return {
					year: label,
					gains,
					losses_applied: 0,
					discount: 0,
					net_capital_gain: null,
					losses_carried_forward: 0
				}
			}

			// Losses come off gains with no discount first, which gives the lowest net gain.
			const losses = carried + t.loss
			const fromOther = Math.min(losses, t.other)
			const fromDiscountable = Math.min(losses - fromOther, t.discountable)
			const discount = (t.discountable - fromDiscountable) / 2
			carried = losses - fromOther - fromDiscountable

			return {
				year: label,
				gains,
				losses_applied: round(fromOther + fromDiscountable),
				discount: round(discount),
				net_capital_gain: round(t.other - fromOther + discount),
				losses_carried_forward: round(carried)
			}
		})
}
