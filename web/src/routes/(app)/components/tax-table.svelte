<script lang="ts">
	import type { TaxYearRow } from '$lib/types'

	export let years: TaxYearRow[]

	const money = (n: number) =>
		`$${n.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
</script>

<div class="space-y-2">
	<h2 class="italic">Net Capital Gain by Financial Year</h2>
	<div class="overflow-x-auto">
		<table class="w-full text-left">
			<thead class="tracking-wider uppercase">
				<tr>
					<th>Year</th>
					<th>Gains</th>
					<th>Losses Used</th>
					<th>Discount</th>
					<th>Net Gain</th>
					<th>Losses Left</th>
				</tr>
			</thead>
			<tbody>
				{#each years as y}
					<tr class="h-8 border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
						<td class="whitespace-nowrap">{y.year}</td>
						<td>{money(y.gains)}</td>
						{#if y.net_capital_gain === null}
							<td colspan="4">Not supported yet (new CGT rules)</td>
						{:else}
							<td>{money(y.losses_applied)}</td>
							<td>{money(y.discount)}</td>
							<td class="font-semibold">{money(y.net_capital_gain)}</td>
							<td>{money(y.losses_carried_forward)}</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="text-xs text-primary/60">
		For Australian resident individuals. Only counts the trades you upload. General information, not
		tax advice.
	</p>
</div>
