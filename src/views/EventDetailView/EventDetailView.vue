<script setup lang="ts">
import { ChevronLeft, Pencil, Trash2, GripVertical } from 'lucide-vue-next'
import Badge from '@/shared/components/Badge/Badge.vue'
import ManaRow from '@/shared/components/ManaRow/ManaRow.vue'
import ModalSheet from '@/shared/components/ModalSheet/ModalSheet.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog.vue'
import Button from '@/shared/components/Button/Button.vue'
import Select from '@/shared/components/Select/Select.vue'
import { useEventDetail } from './useEventDetail'

const props = defineProps<{ id: string }>()
const {
	router,
	playersStore,
	event,
	commanderPlayers,
	draftPlayers,
	draftMatches,
	standingsList,
	standingsOrder,
	moveStanding,
	showMatchSheet,
	editingMatchId,
	matchP1,
	matchP2,
	p1Wins,
	p2Wins,
	deleteMatchId,
	maxScore,
	bestOfLabel,
	scoreIsValid,
	canSaveMatch,
	matchP1Name,
	matchP2Name,
	matchP1Options,
	matchP2Options,
	adjustScore,
	openAddMatch,
	openEditMatch,
	saveMatch,
	confirmDeleteMatch,
	draftLiveStandings,
	requestClose,
	reopen,
	formatDate
} = useEventDetail(props)
</script>

<template>
	<div class="mtgs__event" v-if="event">
		<!-- header -->
		<div class="mtgs__event__header">
			<button class="mtgs__event__back" aria-label="Back" @click="router.back()">
				<ChevronLeft :size="20" />
			</button>
			<div class="mtgs__event__badges">
				<Badge :variant="event.type" />
				<Badge :variant="event.status" />
			</div>
			<span class="mtgs__event__date">{{ formatDate(event.date) }}</span>
			<button
				class="mtgs__event__edit"
				aria-label="Edit event"
				@click="router.push(`/events/${event.id}/edit`)"
			>
				<Pencil :size="15" />
			</button>
		</div>

		<div class="mtgs__event__body">
			<!-- ===== COMMANDER ===== -->
			<template v-if="event.type === 'commander'">
				<!-- player list -->
				<div class="mtgs__event__section">
					<h2 class="mtgs__event__heading">Players</h2>
					<div
						v-for="player in commanderPlayers"
						:key="player.playerId"
						class="mtgs__event__player"
					>
						<span class="mtgs__event__player-name">{{
							playersStore.resolvePlayerName(player.playerId)
						}}</span>
						<span class="mtgs__event__commander">{{ player.commanderName }}</span>
						<ManaRow
							v-if="player.commanderColors.length"
							:colors="player.commanderColors"
							size="1rem"
						/>
					</div>
				</div>

				<!-- standings -->
				<div class="mtgs__event__section">
					<h2 class="mtgs__event__heading">Standings</h2>
					<p v-if="event.status === 'open'" class="mtgs__event__drag-hint">
						Drag to set the finishing order.
					</p>
					<ul ref="standingsList" class="mtgs__event__standings">
						<li
							v-for="(playerId, index) in standingsOrder"
							:key="playerId"
							class="mtgs__event__slot"
						>
							<span class="mtgs__event__slot-rank">{{ index + 1 }}.</span>
							<span class="mtgs__event__slot-name">
								{{ playersStore.resolvePlayerName(playerId) }}
							</span>
							<button
								v-if="event.status === 'open'"
								class="mtgs__event__drag-handle"
								:data-player-id="playerId"
								:aria-label="`Move ${playersStore.resolvePlayerName(playerId)}`"
								@keydown.up.prevent="moveStanding(index, -1)"
								@keydown.down.prevent="moveStanding(index, 1)"
							>
								<GripVertical :size="18" />
							</button>
						</li>
					</ul>
				</div>

				<!-- close button -->
				<div v-if="event.status === 'open'" class="mtgs__event__footer">
					<Button block @click="requestClose">Close Event</Button>
				</div>
			</template>

			<!-- ===== DRAFT ===== -->
			<template v-if="event.type === 'draft'">
				<!-- player list -->
				<div class="mtgs__event__section">
					<h2 class="mtgs__event__heading">Players</h2>
					<div
						v-for="player in draftPlayers"
						:key="player.playerId"
						class="mtgs__event__player"
					>
						<span class="mtgs__event__player-name">{{
							playersStore.resolvePlayerName(player.playerId)
						}}</span>
						<ManaRow v-if="player.colors.length" :colors="player.colors" size="1rem" />
					</div>
				</div>

				<!-- matches -->
				<div class="mtgs__event__section">
					<div class="mtgs__event__section-head">
						<h2 class="mtgs__event__heading mtgs__event__heading--tight">Matches</h2>
						<button
							v-if="event.status === 'open'"
							class="mtgs__event__add-match"
							@click="openAddMatch"
						>
							+ Add Match
						</button>
					</div>
					<div v-if="draftMatches.length === 0" class="mtgs__event__empty">
						No matches yet.
					</div>
					<div v-for="match in draftMatches" :key="match.id" class="mtgs__event__match">
						<span class="mtgs__event__match-player">{{
							playersStore.resolvePlayerName(match.player1Id)
						}}</span>
						<span class="mtgs__event__match-score">
							{{ match.p1Wins }}–{{ match.p2Wins }}
						</span>
						<span class="mtgs__event__match-player mtgs__event__match-player--right">
							{{ playersStore.resolvePlayerName(match.player2Id) }}
						</span>
						<template v-if="event.status === 'open'">
							<button
								class="mtgs__event__icon-btn mtgs__event__icon-btn--edit"
								:aria-label="`Edit match ${playersStore.resolvePlayerName(match.player1Id)} vs ${playersStore.resolvePlayerName(match.player2Id)}`"
								@click="openEditMatch(match)"
							>
								<Pencil :size="13" />
							</button>
							<button
								class="mtgs__event__icon-btn mtgs__event__icon-btn--delete"
								:aria-label="`Delete match ${playersStore.resolvePlayerName(match.player1Id)} vs ${playersStore.resolvePlayerName(match.player2Id)}`"
								@click="deleteMatchId = match.id"
							>
								<Trash2 :size="13" />
							</button>
						</template>
					</div>
				</div>

				<!-- live standings -->
				<div class="mtgs__event__section">
					<h2 class="mtgs__event__heading">Standings</h2>
					<div class="mtgs__event__table-wrap">
						<table class="mtgs__event__table">
							<thead>
								<tr class="mtgs__event__table-head">
									<th class="mtgs__event__th">#</th>
									<th class="mtgs__event__th">Player</th>
									<th class="mtgs__event__th mtgs__event__th--num">Wins</th>
									<th class="mtgs__event__th mtgs__event__th--num">Games</th>
								</tr>
							</thead>
							<tbody>
								<tr
									v-for="(standing, index) in draftLiveStandings"
									:key="standing.playerId"
									class="mtgs__event__row"
								>
									<td class="mtgs__event__td mtgs__event__td--rank">
										{{ index + 1 }}
									</td>
									<td class="mtgs__event__td">
										{{ playersStore.resolvePlayerName(standing.playerId) }}
									</td>
									<td class="mtgs__event__td mtgs__event__td--num">
										{{ standing.matchWins }}
									</td>
									<td class="mtgs__event__td mtgs__event__td--num">
										{{ standing.gameWins }}
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>

				<!-- close -->
				<div v-if="event.status === 'open'" class="mtgs__event__footer">
					<Button block @click="requestClose">Close Event</Button>
				</div>
			</template>

			<!-- reopen -->
			<div v-if="event.status === 'closed'" class="mtgs__event__reopen-wrap">
				<button class="mtgs__event__reopen" @click="reopen">Reopen event</button>
			</div>
		</div>

		<!-- Add / edit match sheet -->
		<ModalSheet
			:open="showMatchSheet"
			:title="editingMatchId ? 'Edit Match' : 'Add Match'"
			@close="showMatchSheet = false"
		>
			<div class="mtgs__event__match-form" v-if="event.type === 'draft'">
				<!-- P1 -->
				<div class="mtgs__event__field">
					<label class="mtgs__event__field-label">Player 1</label>
					<Select v-model="matchP1" :options="matchP1Options" />
				</div>
				<!-- P2 -->
				<div class="mtgs__event__field">
					<label class="mtgs__event__field-label">Player 2</label>
					<Select v-model="matchP2" :options="matchP2Options" />
				</div>
				<!-- Score -->
				<div class="mtgs__event__field">
					<div class="mtgs__event__score-head">
						<label class="mtgs__event__field-label">
							Score (best of {{ bestOfLabel }})
						</label>
						<p class="mtgs__event__score-hint">
							{{ scoreIsValid ? '' : `Invalid result for best of ${bestOfLabel}.` }}
						</p>
					</div>
					<div class="mtgs__event__scoreboard">
						<div class="mtgs__event__counter">
							<span class="mtgs__event__counter-name">{{ matchP1Name }}</span>
							<div class="mtgs__event__counter-controls">
								<button
									class="mtgs__event__counter-btn"
									:disabled="p1Wins <= 0"
									aria-label="Decrease Player 1"
									@click="adjustScore(1, -1)"
								>
									−
								</button>
								<span class="mtgs__event__counter-value">{{ p1Wins }}</span>
								<button
									class="mtgs__event__counter-btn"
									:disabled="p1Wins >= maxScore"
									aria-label="Increase Player 1"
									@click="adjustScore(1, 1)"
								>
									+
								</button>
							</div>
						</div>
						<div class="mtgs__event__counter">
							<span class="mtgs__event__counter-name">{{ matchP2Name }}</span>
							<div class="mtgs__event__counter-controls">
								<button
									class="mtgs__event__counter-btn"
									:disabled="p2Wins <= 0"
									aria-label="Decrease Player 2"
									@click="adjustScore(2, -1)"
								>
									−
								</button>
								<span class="mtgs__event__counter-value">{{ p2Wins }}</span>
								<button
									class="mtgs__event__counter-btn"
									:disabled="p2Wins >= maxScore"
									aria-label="Increase Player 2"
									@click="adjustScore(2, 1)"
								>
									+
								</button>
							</div>
						</div>
					</div>
				</div>
				<Button block :disabled="!canSaveMatch" @click="saveMatch">
					{{ editingMatchId ? 'Save Match' : 'Add Match' }}
				</Button>
			</div>
		</ModalSheet>

		<!-- Delete match confirm -->
		<ConfirmDialog
			:open="!!deleteMatchId"
			title="Delete match?"
			message="This match result will be permanently removed from the event."
			confirm-label="Delete"
			@confirm="confirmDeleteMatch"
			@cancel="deleteMatchId = null"
		/>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__event {
	display: flex;
	flex-direction: column;
	height: 100%;

	&__header {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 16px;
		border-bottom: 1px solid $color-surface-2;
	}

	&__back {
		margin-left: -4px;
		padding: 4px;
		color: $color-text-secondary;
	}

	&__badges {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	&__date {
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__edit {
		padding: 4px;
		color: $color-text-secondary;
		transition: color 0.15s;

		&:hover {
			color: $color-accent;
		}
	}

	&__body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 20px;
		overflow-y: auto;
		padding: 16px;
	}

	&__section {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	&__section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	&__heading {
		margin-bottom: 0;
		font-size: $font-xs;
		font-weight: 400;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: $color-text-secondary;

		&--tight {
			margin: 0;
		}
	}

	&__player {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		border-radius: $radius-md;
		background: $color-surface;
	}

	&__player-name {
		flex: 1;
		overflow: hidden;
		font-size: $font-sm;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__commander {
		max-width: 10rem;
		overflow: hidden;
		font-size: $font-xs;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: $color-text-secondary;
	}

	&__drag-hint {
		margin-top: -4px;
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__standings {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	&__slot {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 12px;
		border-radius: $radius-md;
		background: $color-surface;
	}

	&__slot-rank {
		width: 24px;
		font-size: $font-sm;
		font-weight: 700;
		color: $color-text-secondary;
	}

	&__slot-name {
		flex: 1;
		font-size: $font-sm;
	}

	&__drag-handle {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 8px;
		margin: -4px -8px -4px 0;
		color: $color-text-secondary;
		touch-action: none;
		cursor: grab;

		&:active {
			cursor: grabbing;
			color: $color-accent;
		}
	}

	&__footer {
		margin-top: auto;
	}

	&__add-match {
		font-size: $font-xs;
		font-weight: 500;
		color: $color-accent;
	}

	&__empty {
		padding: 12px 0;
		font-size: $font-sm;
		text-align: center;
		color: $color-text-secondary;
	}

	&__match {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		border-radius: $radius-md;
		background: $color-surface;
	}

	&__match-player {
		flex: 1;
		overflow: hidden;
		font-size: $font-sm;
		text-overflow: ellipsis;
		white-space: nowrap;

		&--right {
			text-align: right;
		}
	}

	&__match-score {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: $font-sm;
		font-weight: 700;
		color: $color-accent;
	}

	&__icon-btn {
		padding: 4px;
		color: $color-text-secondary;
		transition: color 0.15s;

		&--edit:hover {
			color: $color-accent;
		}

		&--delete:hover {
			color: $color-danger;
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

		&--num {
			text-align: right;
		}
	}

	&__row {
		border-bottom: 1px solid $color-surface-2;

		&:last-child {
			border-bottom: 0;
		}
	}

	&__td {
		padding: 8px 12px;

		&--rank {
			color: $color-text-secondary;
		}

		&--num {
			text-align: right;
		}
	}

	&__reopen-wrap {
		text-align: center;
	}

	&__reopen {
		font-size: $font-sm;
		text-decoration: underline;
		text-underline-offset: 2px;
		color: $color-text-secondary;
	}

	&__match-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	&__field {
		display: flex;
		flex-direction: column;
	}

	&__field-label {
		margin-bottom: 4px;
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__scoreboard {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
		margin-top: 2px;
	}

	&__counter {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 10px 12px;
		border-radius: $radius-md;
		background: $color-surface-2;
	}

	&__counter-name {
		overflow: hidden;
		font-size: $font-xs;
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: $color-text-secondary;
	}

	&__counter-controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	&__counter-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: $radius-md;
		font-size: $font-lg;
		font-weight: 600;
		background: $color-surface;
		color: $color-text-primary;
		transition: background-color 0.15s;

		&:hover:not(:disabled) {
			background: rgba($color-accent, 0.2);
			color: $color-accent;
		}

		&:disabled {
			opacity: 0.35;
		}
	}

	&__counter-value {
		font-size: $font-xl;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	&__score-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 16px;
		margin-bottom: 4px;

		.mtgs__event__field-label {
			margin-bottom: 0;
		}
	}

	&__score-hint {
		font-size: $font-xs;
		color: $color-danger;
	}
}
</style>
