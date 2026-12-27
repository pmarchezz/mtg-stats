<script setup lang="ts">
import PillToggle from '@/shared/components/PillToggle/PillToggle.vue'
import StatCard from '@/shared/components/StatCard/StatCard.vue'
import { useHomeView } from './useHomeView'

const {
	tab,
	tabOptions,
	mePlayer,
	hasPlayers,
	meCommanderStats,
	meDraftStats,
	cmdRankings,
	draftRank,
	resolvePlayerName,
	goToPlayers
} = useHomeView()
</script>

<template>
	<div class="mtgs__home">
		<h1 class="mtgs__home__title">Home</h1>

		<!-- No players at all -->
		<div v-if="!hasPlayers" class="mtgs__home__empty">
			<p class="mtgs__home__empty-text">Add players to get started.</p>
			<button class="mtgs__home__link" @click="goToPlayers">Go to Players →</button>
		</div>

		<template v-else>
			<!-- No "me" set -->
			<div v-if="!mePlayer" class="mtgs__home__banner">
				<p class="mtgs__home__banner-text">Who are you?</p>
				<button class="mtgs__home__link" @click="goToPlayers">Set in Players →</button>
			</div>

			<div class="mtgs__home__toggle">
				<PillToggle :options="tabOptions" v-model="tab" />
			</div>

			<template v-if="mePlayer">
				<div
					v-if="tab === 'commander' && meCommanderStats"
					class="mtgs__home__stats mtgs__home__stats--three"
				>
					<StatCard label="Wins" :value="meCommanderStats.wins" tone="win" />
					<StatCard
						label="Avg Place"
						:value="
							meCommanderStats.avgPlacement > 0
								? meCommanderStats.avgPlacement.toFixed(1)
								: '—'
						"
						tone="accent"
					/>
					<StatCard label="Games" :value="meCommanderStats.gamesPlayed" />
				</div>
				<div
					v-if="tab === 'draft' && meDraftStats"
					class="mtgs__home__stats mtgs__home__stats--four"
				>
					<StatCard label="Wins" :value="meDraftStats.wins" tone="win" />
					<StatCard label="Draws" :value="meDraftStats.draws" />
					<StatCard label="Losses" :value="meDraftStats.losses" tone="loss" />
					<StatCard
						label="Win %"
						:value="
							meDraftStats.matchesPlayed > 0
								? `${(meDraftStats.winrate * 100).toFixed(0)}%`
								: '—'
						"
						tone="accent"
					/>
				</div>
			</template>

			<div class="mtgs__home__table-wrap">
				<table v-if="tab === 'commander'" class="mtgs__home__table">
					<thead>
						<tr class="mtgs__home__table-head">
							<th class="mtgs__home__th mtgs__home__th--rank">#</th>
							<th class="mtgs__home__th">Player</th>
							<th class="mtgs__home__th mtgs__home__th--num">W</th>
							<th class="mtgs__home__th mtgs__home__th--num">Avg</th>
							<th class="mtgs__home__th mtgs__home__th--num">GP</th>
						</tr>
					</thead>
					<tbody>
						<tr
							v-for="(entry, rankIndex) in cmdRankings"
							:key="entry.playerId"
							class="mtgs__home__row"
							:class="{ 'mtgs__home__row--me': entry.playerId === mePlayer?.id }"
						>
							<td
								class="mtgs__home__td mtgs__home__td--rank"
								:class="{ 'mtgs__home__td--top': rankIndex < 3 }"
							>
								{{ rankIndex + 1 }}
							</td>
							<td
								class="mtgs__home__td mtgs__home__td--name"
								:class="{ 'mtgs__home__td--me': entry.playerId === mePlayer?.id }"
							>
								{{ resolvePlayerName(entry.playerId) }}
							</td>
							<td class="mtgs__home__td mtgs__home__td--num">{{ entry.wins }}</td>
							<td class="mtgs__home__td mtgs__home__td--num">
								{{ entry.gamesPlayed > 0 ? entry.avgPlacement.toFixed(1) : '—' }}
							</td>
							<td class="mtgs__home__td mtgs__home__td--num">
								{{ entry.gamesPlayed }}
							</td>
						</tr>
					</tbody>
				</table>

				<table v-if="tab === 'draft'" class="mtgs__home__table">
					<thead>
						<tr class="mtgs__home__table-head">
							<th class="mtgs__home__th mtgs__home__th--rank">#</th>
							<th class="mtgs__home__th">Player</th>
							<th class="mtgs__home__th mtgs__home__th--num">W</th>
							<th class="mtgs__home__th mtgs__home__th--num">D</th>
							<th class="mtgs__home__th mtgs__home__th--num">L</th>
							<th class="mtgs__home__th mtgs__home__th--num">WR%</th>
						</tr>
					</thead>
					<tbody>
						<tr
							v-for="(entry, rankIndex) in draftRank"
							:key="entry.playerId"
							class="mtgs__home__row"
							:class="{ 'mtgs__home__row--me': entry.playerId === mePlayer?.id }"
						>
							<td
								class="mtgs__home__td mtgs__home__td--rank"
								:class="{ 'mtgs__home__td--top': rankIndex < 3 }"
							>
								{{ rankIndex + 1 }}
							</td>
							<td
								class="mtgs__home__td mtgs__home__td--name"
								:class="{ 'mtgs__home__td--me': entry.playerId === mePlayer?.id }"
							>
								{{ resolvePlayerName(entry.playerId) }}
							</td>
							<td class="mtgs__home__td mtgs__home__td--num">{{ entry.wins }}</td>
							<td class="mtgs__home__td mtgs__home__td--num">{{ entry.draws }}</td>
							<td class="mtgs__home__td mtgs__home__td--num">{{ entry.losses }}</td>
							<td class="mtgs__home__td mtgs__home__td--num">
								{{
									entry.matchesPlayed > 0
										? `${(entry.winrate * 100).toFixed(0)}%`
										: '—'
								}}
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</template>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__home {
	padding: 16px;

	&__title {
		margin-bottom: 16px;
		font-size: $font-xl;
		font-weight: 700;
	}

	&__empty,
	&__banner {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 20px;
		border-radius: $radius-lg;
		background: $color-surface;
	}

	&__banner {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 16px;
		margin-bottom: 16px;
	}

	&__empty {
		align-items: center;
		text-align: center;
	}

	&__empty-text,
	&__banner-text {
		font-size: $font-sm;
		color: $color-text-secondary;
	}

	&__link {
		font-size: $font-sm;
		font-weight: 500;
		color: $color-accent;
	}

	&__toggle {
		margin-bottom: 16px;
	}

	&__stats {
		display: grid;
		gap: 8px;
		margin-bottom: 24px;

		&--three {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		&--four {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	&__table-wrap {
		overflow: hidden;
		border-radius: $radius-lg;
		background: $color-surface;
	}

	&__table {
		width: 100%;
		font-size: $font-sm;
	}

	&__table-head {
		border-bottom: 1px solid $color-surface-2;
	}

	&__th {
		padding: 8px 12px;
		font-size: $font-xs;
		font-weight: 400;
		text-align: left;
		color: $color-text-secondary;

		&--rank {
			width: 32px;
		}

		&--num {
			text-align: right;
		}
	}

	&__row {
		border-bottom: 1px solid $color-surface-2;

		&:last-child {
			border-bottom: 0;
		}

		&--me {
			background: rgba($color-accent, 0.05);
		}
	}

	&__td {
		padding: 8px 12px;

		&--rank {
			font-weight: 700;
			color: $color-text-secondary;
		}

		&--top {
			color: $color-accent;
		}

		&--name {
			font-weight: 500;
		}

		&--me {
			color: $color-accent;
		}

		&--num {
			text-align: right;
		}
	}
}
</style>
