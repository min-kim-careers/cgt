import { afterEach, describe, expect, it } from 'vitest'
import { fifo } from '$lib/helpers/cgt'
import { formatDate } from '$lib/helpers/export'
import { taxByYear } from '$lib/helpers/tax'
import type { Trade } from '$lib/types'

function trade(date: [number, number, number], side: 'BUY' | 'SELL', gross: number): Trade {
	const [y, m, d] = date
	return {
		trade_date: new Date(y, m - 1, d),
		symbol: 'ABC',
		side,
		quantity: 10,
		price: gross / 10,
		gross,
		brokerage: 0,
		source: 'test'
	}
}

const years = (...trades: Trade[]) => taxByYear(fifo(trades, []).cgt)

describe('CGT discount', () => {
	it('halves a gain on shares held for more than 12 months', () => {
		const [y] = years(trade([2024, 7, 1], 'BUY', 100), trade([2025, 7, 2], 'SELL', 300))
		expect(y).toMatchObject({ year: '2025-26', gains: 200, discount: 100, net_capital_gain: 100 })
	})

	it('gives no discount when sold on the first anniversary', () => {
		const [y] = years(trade([2024, 7, 1], 'BUY', 100), trade([2025, 7, 1], 'SELL', 300))
		expect(y).toMatchObject({ discount: 0, net_capital_gain: 200 })
	})
})

describe('losses', () => {
	it('come off gains with no discount first', () => {
		const [, y] = years(
			trade([2023, 1, 1], 'BUY', 100),
			trade([2023, 2, 1], 'SELL', 50), // 50 loss, carried from 2022-23
			trade([2023, 3, 1], 'BUY', 100),
			trade([2024, 8, 1], 'SELL', 300), // 200 gain, discounted
			trade([2024, 9, 1], 'BUY', 100),
			trade([2024, 10, 1], 'SELL', 180) // 80 gain, no discount
		)
		// 80 - 50 = 30, plus half of 200
		expect(y).toMatchObject({ losses_applied: 50, discount: 100, net_capital_gain: 130 })
	})

	it('carry forward when they are bigger than the gains', () => {
		const [y] = years(trade([2024, 8, 1], 'BUY', 100), trade([2024, 9, 1], 'SELL', 40))
		expect(y).toMatchObject({ net_capital_gain: 0, losses_carried_forward: 60 })
	})
})

it('starts a new financial year on 1 July', () => {
	const rows = years(
		trade([2025, 1, 1], 'BUY', 100),
		trade([2025, 6, 30], 'SELL', 110),
		trade([2025, 6, 30], 'BUY', 100),
		trade([2025, 7, 1], 'SELL', 110)
	)
	expect(rows.map((r) => r.year)).toEqual(['2024-25', '2025-26'])
})

it('gives no net gain for sales from 1 July 2027', () => {
	const [y] = years(trade([2025, 1, 1], 'BUY', 100), trade([2027, 7, 1], 'SELL', 300))
	expect(y).toMatchObject({ year: '2027-28', gains: 200, net_capital_gain: null })
})

describe('export dates', () => {
	const tz = process.env.TZ
	afterEach(() => {
		if (tz === undefined) delete process.env.TZ
		else process.env.TZ = tz
	})

	it('keeps the trade date in Sydney', () => {
		process.env.TZ = 'Australia/Sydney'
		expect(formatDate(new Date(2025, 6, 1))).toBe('2025-07-01')
	})
})
