<script lang="ts">
	import Button from '$lib/components/button.svelte'
	import { normaliseSymbol } from '$lib/helpers/normalise'
	import type { Split } from '$lib/types'

	export let splits: Split[]

	let symbol = ''
	let date = ''
	let ratio: number | null = null

	$: valid = symbol.trim() !== '' && date !== '' && ratio !== null && ratio > 0

	function add() {
		if (!valid || ratio === null) return
		// local midnight, the same as trade dates
		const [y, m, d] = date.split('-').map(Number)
		splits = [...splits, { symbol: normaliseSymbol(symbol), date: new Date(y, m - 1, d), ratio }]
		symbol = ''
		date = ''
		ratio = null
	}
</script>

<details class="w-full text-sm">
	<summary class="cursor-pointer">
		Stock splits (optional){splits.length ? `: ${splits.length}` : ''}
	</summary>

	<div class="space-y-2 pt-2">
		<p class="text-xs text-primary/60">
			Add any split on shares you held, then click Process. For a 4-for-1 split, enter 4.
		</p>

		<form class="flex flex-wrap gap-2" on:submit|preventDefault={add}>
			<input
				class="w-28 rounded border px-2"
				placeholder="Symbol"
				aria-label="Symbol"
				bind:value={symbol}
			/>
			<input class="rounded border px-2" type="date" aria-label="Split date" bind:value={date} />
			<input
				class="w-24 rounded border px-2"
				type="number"
				min="0"
				step="any"
				placeholder="Ratio"
				aria-label="Ratio"
				bind:value={ratio}
			/>
			<Button type="submit" disabled={!valid} class="w-24">Add</Button>
		</form>

		{#each splits as s, i}
			<div class="flex gap-4">
				<span>{s.symbol}</span>
				<span>{s.date.toLocaleDateString('en-AU')}</span>
				<span>{s.ratio} for 1</span>
				<button
					class="cursor-pointer"
					aria-label="Remove {s.symbol} split"
					on:click={() => (splits = splits.filter((_, j) => j !== i))}
				>
					&times;
				</button>
			</div>
		{/each}
	</div>
</details>
