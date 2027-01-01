<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next'
import PillToggle from '@/shared/components/PillToggle/PillToggle.vue'
import ManaRow from '@/shared/components/ManaRow/ManaRow.vue'
import Button from '@/shared/components/Button/Button.vue'
import { useCreateEvent } from './useCreateEvent'

const props = defineProps<{ id?: string }>()

const {
	editing,
	step,
	eventType,
	eventTypeOptions,
	eventDate,
	selectedPlayerIds,
	canProceed,
	togglePlayer,
	selectEventType,
	playersStore,
	commanderEntries,
	commanderError,
	onCommanderInput,
	onCommanderFocus,
	selectCommander,
	hideCommanderSuggestions,
	draftType,
	draftTypeOptions,
	bestOf,
	bestOfOptions,
	setQuery,
	filteredSets,
	showSetDropdown,
	openSetDropdown,
	selectSet,
	hideSetDropdown,
	setsError,
	setMissing,
	manaColors,
	toggleColor,
	swatchStyle,
	goBack,
	goToPlayers,
	goToStep2,
	createEvent
} = useCreateEvent(props)
</script>

<template>
	<div class="mtgs__create">
		<!-- header -->
		<div class="mtgs__create__header">
			<button class="mtgs__create__back" aria-label="Back" @click="goBack">
				<ChevronLeft :size="20" />
			</button>
			<h1 class="mtgs__create__title">
				{{ editing ? 'Edit Event' : step === 1 ? 'New Event' : 'Event Details' }}
			</h1>
			<span class="mtgs__create__step">{{ step }}/2</span>
		</div>

		<div class="mtgs__create__body">
			<!-- ===== STEP 1 ===== -->
			<template v-if="step === 1">
				<!-- Type -->
				<div>
					<label class="mtgs__create__label">Type</label>
					<div class="mtgs__create__type-grid">
						<button
							v-for="typeOption in eventTypeOptions"
							:key="typeOption"
							class="mtgs__create__type-btn"
							:class="{ 'mtgs__create__type-btn--active': eventType === typeOption }"
							:disabled="editing"
							@click="selectEventType(typeOption)"
						>
							{{ typeOption }}
						</button>
					</div>
					<p v-if="editing" class="mtgs__create__hint mtgs__create__hint--spaced">
						Event type can't be changed after creation.
					</p>
				</div>

				<!-- Date -->
				<div>
					<label class="mtgs__create__label">Date</label>
					<input v-model="eventDate" type="date" class="mtgs__create__input" />
				</div>

				<!-- Players -->
				<div>
					<label class="mtgs__create__label">
						Players <span class="mtgs__create__label-note">(select 2+)</span>
					</label>
					<ul class="mtgs__create__players">
						<li
							v-for="player in playersStore.players"
							:key="player.id"
							class="mtgs__create__player"
							:class="{
								'mtgs__create__player--selected': selectedPlayerIds.has(player.id)
							}"
							@click="togglePlayer(player.id)"
						>
							<div
								class="mtgs__create__check"
								:class="{
									'mtgs__create__check--checked': selectedPlayerIds.has(player.id)
								}"
							>
								<span
									v-if="selectedPlayerIds.has(player.id)"
									class="mtgs__create__check-mark"
									>✓</span
								>
							</div>
							<span class="mtgs__create__player-name">{{ player.name }}</span>
							<span v-if="player.isMe === 1" class="mtgs__create__me-tag">me</span>
						</li>
					</ul>
					<p v-if="playersStore.players.length === 0" class="mtgs__create__empty">
						No players.
						<button class="mtgs__create__link" @click="goToPlayers">
							Add some first</button
						>.
					</p>
				</div>
			</template>

			<!-- ===== STEP 2: COMMANDER ===== -->
			<template v-if="step === 2 && eventType === 'commander'">
				<p class="mtgs__create__hint">Enter each player's commander.</p>
				<p v-if="commanderError" class="mtgs__create__error">{{ commanderError }}</p>
				<div
					v-for="entry in commanderEntries"
					:key="entry.playerId"
					class="mtgs__create__field"
				>
					<label class="mtgs__create__field-label">
						{{ playersStore.resolvePlayerName(entry.playerId) }}
					</label>
					<div class="mtgs__create__autocomplete">
						<input
							v-model="entry.query"
							type="text"
							placeholder="Commander name…"
							class="mtgs__create__input"
							@input="onCommanderInput(entry)"
							@focus="onCommanderFocus(entry)"
							@blur="hideCommanderSuggestions(entry)"
						/>
						<ul v-if="entry.suggestions.length" class="mtgs__create__suggestions">
							<li
								v-for="suggestion in entry.suggestions"
								:key="suggestion.id || suggestion.name"
								class="mtgs__create__suggestion"
								@mousedown.prevent="selectCommander(entry, suggestion)"
							>
								<span class="mtgs__create__suggestion-name">{{
									suggestion.name
								}}</span>
								<ManaRow :colors="suggestion.colors" size="1rem" />
							</li>
						</ul>
					</div>
					<div v-if="entry.selected" class="mtgs__create__selected">
						<ManaRow :colors="entry.selected.colors" size="1rem" />
						<span class="mtgs__create__selected-name">{{ entry.selected.name }}</span>
					</div>
				</div>
			</template>

			<!-- ===== STEP 2: DRAFT ===== -->
			<template v-if="step === 2 && eventType === 'draft'">
				<!-- Draft type -->
				<div>
					<label class="mtgs__create__label">Draft type</label>
					<PillToggle :options="draftTypeOptions" v-model="draftType" />
				</div>

				<!-- Set selector -->
				<div v-if="draftType === 'set'">
					<label class="mtgs__create__label">
						Set <span class="mtgs__create__label-note">(required)</span>
					</label>
					<div class="mtgs__create__autocomplete">
						<input
							v-model="setQuery"
							type="text"
							placeholder="Search set…"
							class="mtgs__create__input"
							@focus="openSetDropdown"
							@blur="hideSetDropdown"
						/>
						<ul
							v-if="showSetDropdown && filteredSets.length"
							class="mtgs__create__suggestions"
						>
							<li
								v-for="setOption in filteredSets"
								:key="setOption.code"
								class="mtgs__create__suggestion"
								@mousedown.prevent="selectSet(setOption)"
							>
								<span class="mtgs__create__suggestion-code">{{
									setOption.code
								}}</span>
								<span>{{ setOption.name }}</span>
							</li>
						</ul>
					</div>
					<p v-if="setsError" class="mtgs__create__error mtgs__create__error--spaced">
						{{ setsError }}
					</p>
				</div>

				<!-- Best of -->
				<div>
					<label class="mtgs__create__label">Format</label>
					<PillToggle :options="bestOfOptions" v-model="bestOf" />
				</div>

				<!-- Player colors -->
				<div>
					<label class="mtgs__create__label">Player colors</label>
					<div class="mtgs__create__color-list">
						<div
							v-for="playerId in [...selectedPlayerIds]"
							:key="playerId"
							class="mtgs__create__color-row"
						>
							<span class="mtgs__create__color-name">{{
								playersStore.resolvePlayerName(playerId)
							}}</span>
							<div class="mtgs__create__swatches">
								<button
									v-for="color in manaColors"
									:key="color"
									class="mtgs__create__swatch"
									:aria-label="`${color} for ${playersStore.resolvePlayerName(playerId)}`"
									:style="swatchStyle(playerId, color)"
									@click="toggleColor(playerId, color)"
								>
									{{ color }}
								</button>
							</div>
						</div>
					</div>
				</div>
			</template>
		</div>

		<!-- sticky footer button -->
		<div class="mtgs__create__footer mtgs__safe-bottom">
			<Button v-if="step === 1" block :disabled="!canProceed" @click="goToStep2">Next</Button>
			<p v-if="setMissing" class="mtgs__create__hint mtgs__create__hint--center">
				Pick a set to continue.
			</p>
			<Button v-else block :disabled="setMissing" @click="createEvent">
				{{ editing ? 'Save Changes' : 'Create Event' }}
			</Button>
		</div>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__create {
	display: flex;
	flex-direction: column;
	height: 100%;

	&__header {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		border-bottom: 1px solid $color-surface-2;
	}

	&__back {
		margin-left: -4px;
		padding: 4px;
		color: $color-text-secondary;
	}

	&__title {
		font-size: $font-base;
		font-weight: 600;
	}

	&__step {
		margin-left: auto;
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 20px;
		overflow-y: auto;
		padding: 16px;
	}

	&__label {
		display: block;
		margin-bottom: 8px;
		font-size: $font-xs;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: $color-text-secondary;
	}

	&__label-note {
		text-transform: none;
	}

	&__type-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
	}

	&__type-btn {
		padding: 12px 0;
		border: 2px solid $color-surface-2;
		border-radius: $radius-lg;
		font-size: $font-sm;
		font-weight: 500;
		text-align: center;
		text-transform: capitalize;
		color: $color-text-secondary;
		transition:
			border-color 0.15s,
			background-color 0.15s,
			color 0.15s;

		&--active {
			border-color: $color-accent;
			background: rgba($color-accent, 0.1);
			color: $color-accent;
		}

		&:disabled {
			opacity: 0.5;
		}
	}

	&__hint {
		font-size: $font-sm;
		color: $color-text-secondary;

		&--spaced {
			margin-top: 6px;
			font-size: $font-xs;
		}

		&--center {
			margin-bottom: 8px;
			font-size: $font-xs;
			text-align: center;
		}
	}

	&__error {
		font-size: $font-xs;
		color: $color-danger;

		&--spaced {
			margin-top: 6px;
		}
	}

	&__input {
		width: 100%;
		padding: 8px 12px;
		border: 0;
		border-radius: $radius-md;
		font-size: $font-sm;
		outline: none;
		background: $color-surface-2;
		color: $color-text-primary;

		&:focus {
			box-shadow: 0 0 0 1px $color-accent;
		}
	}

	&__players {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	&__player {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 12px;
		border-radius: $radius-md;
		background: $color-surface;
		cursor: pointer;

		&--selected {
			box-shadow: 0 0 0 1px $color-accent;
		}
	}

	&__check {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 16px;
		height: 16px;
		border: 2px solid $color-surface-2;
		border-radius: 4px;
		transition:
			background-color 0.15s,
			border-color 0.15s;

		&--checked {
			border-color: $color-accent;
			background: $color-accent;
		}
	}

	&__check-mark {
		font-size: $font-xs;
		line-height: 1;
		color: $color-on-accent;
	}

	&__player-name {
		font-size: $font-sm;
	}

	&__me-tag {
		margin-left: auto;
		font-size: $font-xs;
		color: $color-accent;
	}

	&__empty {
		padding: 16px 0;
		font-size: $font-sm;
		text-align: center;
		color: $color-text-secondary;
	}

	&__link {
		color: $color-accent;
	}

	&__field {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	&__field-label {
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__autocomplete {
		position: relative;
	}

	&__suggestions {
		position: absolute;
		top: 100%;
		right: 0;
		left: 0;
		z-index: 20;
		max-height: 12rem;
		margin-top: 4px;
		overflow-y: auto;
		border: 1px solid $color-surface-2;
		border-radius: $radius-md;
		background: $color-surface;
		box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
	}

	&__suggestion {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		font-size: $font-sm;
		cursor: pointer;

		&:hover {
			background: $color-surface-2;
		}
	}

	&__suggestion-name {
		flex: 1;
	}

	&__suggestion-code {
		flex-shrink: 0;
		width: 2.5rem;
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__selected {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 0 4px;
	}

	&__selected-name {
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__color-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	&__color-row {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	&__color-name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		font-size: $font-sm;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__swatches {
		display: flex;
		flex-shrink: 0;
		gap: 4px;
	}

	&__swatch {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border: 2px solid transparent;
		border-radius: $radius-full;
		font-size: $font-xs;
		font-weight: 700;
		transition:
			background-color 0.15s,
			border-color 0.15s,
			color 0.15s;
	}

	&__footer {
		padding: 12px 16px 24px;
		border-top: 1px solid $color-surface-2;
	}
}
</style>
