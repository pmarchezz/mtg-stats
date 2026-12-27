<script setup lang="ts">
import PillToggle from '@/shared/components/PillToggle/PillToggle.vue'
import StatCard from '@/shared/components/StatCard/StatCard.vue'
import ManaRow from '@/shared/components/ManaRow/ManaRow.vue'
import { useStatsView } from './useStatsView'

const {
	mainTab,
	mainTabOptions,
	formatTab,
	formatOptions,
	mePlayer,
	cmdRankings,
	draftRank,
	players,
	selectedPlayerId,
	cmdStats,
	draftStats,
	perCmd,
	perColor,
	perSet,
	selectPlayer,
	resolvePlayerName
} = useStatsView()
</script>

<template>
	<div class="mtgs__stats">
		<h1 class="mtgs__stats__title">Stats</h1>

		<div class="mtgs__stats__tabs">
			<PillToggle :options="mainTabOptions" v-model="mainTab" />
		</div>

		<!-- ===== RANKINGS ===== -->
		<template v-if="mainTab === 'rankings'">
			<div class="mtgs__stats__subtabs">
				<PillToggle :options="formatOptions" v-model="formatTab" />
			</div>

			<div class="mtgs__stats__table-wrap">
				<!-- Commander -->
				<table v-if="formatTab === 'commander'" class="mtgs__stats__table">
					<thead>
						<tr class="mtgs__stats__table-head">
							<th class="mtgs__stats__th mtgs__stats__th--rank">#</th>
							<th class="mtgs__stats__th">Player</th>
							<th class="mtgs__stats__th mtgs__stats__th--num">W</th>
							<th class="mtgs__stats__th mtgs__stats__th--num">Avg</th>
							<th class="mtgs__stats__th mtgs__stats__th--num">GP</th>
						</tr>
					</thead>
					<tbody>
						<tr
							v-for="(entry, rankIndex) in cmdRankings"
							:key="entry.playerId"
							class="mtgs__stats__row"
							:class="{ 'mtgs__stats__row--me': entry.playerId === mePlayer?.id }"
						>
							<td
								class="mtgs__stats__td mtgs__stats__td--rank"
								:class="{ 'mtgs__stats__td--top': rankIndex < 3 }"
							>
								{{ rankIndex + 1 }}
							</td>
							<td
								class="mtgs__stats__td mtgs__stats__td--name"
								:class="{ 'mtgs__stats__td--me': entry.playerId === mePlayer?.id }"
							>
								{{ resolvePlayerName(entry.playerId) }}
							</td>
							<td class="mtgs__stats__td mtgs__stats__td--num">{{ entry.wins }}</td>
							<td class="mtgs__stats__td mtgs__stats__td--num">
								{{ entry.gamesPlayed > 0 ? entry.avgPlacement.toFixed(1) : '—' }}
							</td>
							<td class="mtgs__stats__td mtgs__stats__td--num">
								{{ entry.gamesPlayed }}
							</td>
						</tr>
					</tbody>
				</table>

				<!-- Draft -->
				<table v-if="formatTab === 'draft'" class="mtgs__stats__table">
					<thead>
						<tr class="mtgs__stats__table-head">
							<th class="mtgs__stats__th mtgs__stats__th--rank">#</th>
							<th class="mtgs__stats__th">Player</th>
							<th class="mtgs__stats__th mtgs__stats__th--num">W</th>
							<th class="mtgs__stats__th mtgs__stats__th--num">D</th>
							<th class="mtgs__stats__th mtgs__stats__th--num">L</th>
							<th class="mtgs__stats__th mtgs__stats__th--num">WR%</th>
						</tr>
					</thead>
					<tbody>
						<tr
							v-for="(entry, rankIndex) in draftRank"
							:key="entry.playerId"
							class="mtgs__stats__row"
							:class="{ 'mtgs__stats__row--me': entry.playerId === mePlayer?.id }"
						>
							<td
								class="mtgs__stats__td mtgs__stats__td--rank"
								:class="{ 'mtgs__stats__td--top': rankIndex < 3 }"
							>
								{{ rankIndex + 1 }}
							</td>
							<td
								class="mtgs__stats__td mtgs__stats__td--name"
								:class="{ 'mtgs__stats__td--me': entry.playerId === mePlayer?.id }"
							>
								{{ resolvePlayerName(entry.playerId) }}
							</td>
							<td class="mtgs__stats__td mtgs__stats__td--num">{{ entry.wins }}</td>
							<td class="mtgs__stats__td mtgs__stats__td--num">{{ entry.draws }}</td>
							<td class="mtgs__stats__td mtgs__stats__td--num">{{ entry.losses }}</td>
							<td class="mtgs__stats__td mtgs__stats__td--num">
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

		<!-- ===== PLAYER STATS ===== -->
		<template v-if="mainTab === 'player'">
			<div class="mtgs__stats__players">
				<button
					v-for="player in players"
					:key="player.id"
					class="mtgs__stats__player-chip"
					:class="{ 'mtgs__stats__player-chip--active': selectedPlayerId === player.id }"
					@click="selectPlayer(player.id)"
				>
					{{ player.name }}
				</button>
			</div>

			<div class="mtgs__stats__subtabs">
				<PillToggle :options="formatOptions" v-model="formatTab" />
			</div>

			<!-- Commander player stats -->
			<template v-if="formatTab === 'commander' && cmdStats">
				<div class="mtgs__stats__cards mtgs__stats__cards--three">
					<StatCard label="Games" :value="cmdStats.gamesPlayed" />
					<StatCard label="Wins" :value="cmdStats.wins" tone="win" />
					<StatCard
						label="Avg Place"
						:value="cmdStats.gamesPlayed > 0 ? cmdStats.avgPlacement.toFixed(1) : '—'"
						tone="accent"
					/>
				</div>
				<div v-if="perCmd.length" class="mtgs__stats__table-wrap">
					<table class="mtgs__stats__table">
						<thead>
							<tr class="mtgs__stats__table-head">
								<th class="mtgs__stats__th">Commander</th>
								<th class="mtgs__stats__th mtgs__stats__th--num">GP</th>
								<th class="mtgs__stats__th mtgs__stats__th--num">W</th>
								<th class="mtgs__stats__th mtgs__stats__th--num">Avg</th>
							</tr>
						</thead>
						<tbody>
							<tr
								v-for="commander in perCmd"
								:key="commander.commanderName"
								class="mtgs__stats__row"
							>
								<td class="mtgs__stats__td">
									<div class="mtgs__stats__commander">
										<span class="mtgs__stats__commander-name">{{
											commander.commanderName
										}}</span>
										<ManaRow
											v-if="commander.commanderColors.length"
											:colors="commander.commanderColors"
											size="0.9rem"
										/>
									</div>
								</td>
								<td class="mtgs__stats__td mtgs__stats__td--num">
									{{ commander.gamesPlayed }}
								</td>
								<td class="mtgs__stats__td mtgs__stats__td--num">
									{{ commander.wins }}
								</td>
								<td class="mtgs__stats__td mtgs__stats__td--num">
									{{ commander.avgPlacement.toFixed(1) }}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p v-else class="mtgs__stats__empty">No commander events yet.</p>
			</template>

			<!-- Draft player stats -->
			<template v-if="formatTab === 'draft' && draftStats">
				<div class="mtgs__stats__cards mtgs__stats__cards--four">
					<StatCard label="W" :value="draftStats.wins" tone="win" />
					<StatCard label="D" :value="draftStats.draws" />
					<StatCard label="L" :value="draftStats.losses" tone="loss" />
					<StatCard
						label="WR%"
						:value="
							draftStats.matchesPlayed > 0
								? `${(draftStats.winrate * 100).toFixed(0)}%`
								: '—'
						"
						tone="accent"
					/>
				</div>

				<!-- per color combo -->
				<div
					v-if="perColor.length"
					class="mtgs__stats__table-wrap mtgs__stats__table-wrap--spaced"
				>
					<table class="mtgs__stats__table">
						<thead>
							<tr class="mtgs__stats__table-head">
								<th class="mtgs__stats__th">Colors</th>
								<th class="mtgs__stats__th mtgs__stats__th--num">M</th>
								<th class="mtgs__stats__th mtgs__stats__th--num">WR%</th>
							</tr>
						</thead>
						<tbody>
							<tr
								v-for="colorStats in perColor"
								:key="colorStats.colors.join('')"
								class="mtgs__stats__row"
							>
								<td class="mtgs__stats__td">
									<ManaRow :colors="colorStats.colors" size="1rem" />
								</td>
								<td class="mtgs__stats__td mtgs__stats__td--num">
									{{ colorStats.matchesPlayed }}
								</td>
								<td class="mtgs__stats__td mtgs__stats__td--num">
									{{
										colorStats.matchesPlayed > 0
											? `${(colorStats.winrate * 100).toFixed(0)}%`
											: '—'
									}}
								</td>
							</tr>
						</tbody>
					</table>
				</div>

				<!-- per set -->
				<div v-if="perSet.length" class="mtgs__stats__table-wrap">
					<table class="mtgs__stats__table">
						<thead>
							<tr class="mtgs__stats__table-head">
								<th class="mtgs__stats__th">Set</th>
								<th class="mtgs__stats__th mtgs__stats__th--num">M</th>
								<th class="mtgs__stats__th mtgs__stats__th--num">WR%</th>
							</tr>
						</thead>
						<tbody>
							<tr
								v-for="setStats in perSet"
								:key="setStats.setCode"
								class="mtgs__stats__row"
							>
								<td class="mtgs__stats__td">{{ setStats.setName }}</td>
								<td class="mtgs__stats__td mtgs__stats__td--num">
									{{ setStats.matchesPlayed }}
								</td>
								<td class="mtgs__stats__td mtgs__stats__td--num">
									{{
										setStats.matchesPlayed > 0
											? `${(setStats.winrate * 100).toFixed(0)}%`
											: '—'
									}}
								</td>
							</tr>
						</tbody>
					</table>
				</div>

				<p v-if="!perColor.length && !perSet.length" class="mtgs__stats__empty">
					No draft events yet.
				</p>
			</template>
		</template>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__stats {
	padding: 16px;

	&__title {
		margin-bottom: 16px;
		font-size: $font-xl;
		font-weight: 700;
	}

	&__tabs {
		margin-bottom: 16px;
	}

	&__subtabs {
		margin-bottom: 12px;
	}

	&__table-wrap {
		overflow: hidden;
		border-radius: $radius-lg;
		background: $color-surface;

		&--spaced {
			margin-bottom: 12px;
		}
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

	&__players {
		display: flex;
		gap: 8px;
		margin-bottom: 16px;
		padding-bottom: 4px;
		overflow-x: auto;
	}

	&__player-chip {
		flex-shrink: 0;
		padding: 6px 12px;
		border-radius: $radius-full;
		font-size: $font-sm;
		white-space: nowrap;
		background: $color-surface;
		color: $color-text-secondary;
		transition:
			background-color 0.15s,
			color 0.15s;

		&--active {
			background: $color-accent;
			color: $color-on-accent;
			font-weight: 500;
		}
	}

	&__cards {
		display: grid;
		gap: 8px;
		margin-bottom: 16px;

		&--three {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		&--four {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	&__commander {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	&__commander-name {
		max-width: 7rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__empty {
		padding: 16px 0;
		font-size: $font-sm;
		text-align: center;
		color: $color-text-secondary;
	}
}
</style>
