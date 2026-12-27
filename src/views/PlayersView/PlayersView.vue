<script setup lang="ts">
import { Trash2, UserPlus, Star, Download, Upload } from 'lucide-vue-next'
import ModalSheet from '@/shared/components/ModalSheet/ModalSheet.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog.vue'
import Button from '@/shared/components/Button/Button.vue'
import { usePlayersView } from './usePlayersView'

const {
	players,
	showAdd,
	newName,
	newIsMe,
	hasMe,
	openAdd,
	closeAdd,
	addPlayer,
	setAsMe,
	deleteTarget,
	requestDelete,
	cancelDelete,
	confirmDelete,
	fileInput,
	importCandidate,
	dataMessage,
	dataError,
	exportData,
	onFilePicked,
	cancelImport,
	confirmImport
} = usePlayersView()
</script>

<template>
	<div class="mtgs__players">
		<div class="mtgs__players__header">
			<h1 class="mtgs__players__title">Players</h1>
			<button class="mtgs__players__add" @click="openAdd"><UserPlus :size="16" /> Add</button>
		</div>

		<div v-if="players.length === 0" class="mtgs__players__empty">
			No players yet. Add one to get started.
		</div>

		<ul v-else class="mtgs__players__list">
			<li
				v-for="player in players"
				:key="player.id"
				class="mtgs__players__row"
				:class="{ 'mtgs__players__row--me': player.isMe === 1 }"
			>
				<span
					class="mtgs__players__name"
					:class="{ 'mtgs__players__name--me': player.isMe === 1 }"
				>
					{{ player.name }}
				</span>
				<span v-if="player.isMe === 1" class="mtgs__players__me-badge">me</span>
				<button
					v-else
					class="mtgs__players__icon-btn mtgs__players__icon-btn--star"
					:aria-label="`Set ${player.name} as me`"
					title="This is me"
					@click="setAsMe(player.id)"
				>
					<Star :size="15" />
				</button>
				<button
					class="mtgs__players__icon-btn mtgs__players__icon-btn--delete"
					@click="requestDelete(player.id)"
					:aria-label="`Delete ${player.name}`"
				>
					<Trash2 :size="15" />
				</button>
			</li>
		</ul>

		<!-- Data -->
		<section class="mtgs__players__data">
			<h2 class="mtgs__players__data-title">Data</h2>
			<div class="mtgs__players__data-actions">
				<Button variant="secondary" class="mtgs__players__data-btn" @click="exportData">
					<Download :size="15" /> Export
				</Button>
				<Button
					variant="secondary"
					class="mtgs__players__data-btn"
					@click="fileInput?.click()"
				>
					<Upload :size="15" /> Import
				</Button>
			</div>
			<input
				ref="fileInput"
				type="file"
				accept="application/json,.json"
				class="mtgs__players__file"
				@change="onFilePicked"
			/>
			<p v-if="dataError" class="mtgs__players__msg mtgs__players__msg--error">
				{{ dataError }}
			</p>
			<p v-if="dataMessage" class="mtgs__players__msg mtgs__players__msg--success">
				{{ dataMessage }}
			</p>
		</section>
	</div>

	<!-- Add player sheet -->
	<ModalSheet :open="showAdd" title="Add Player" @close="closeAdd">
		<div class="mtgs__players__sheet">
			<div class="mtgs__players__field">
				<label class="mtgs__players__label">Name</label>
				<input
					v-model="newName"
					type="text"
					placeholder="Player name"
					class="mtgs__players__input"
					@keyup.enter="addPlayer"
				/>
			</div>
			<label
				class="mtgs__players__me-toggle"
				:class="{ 'mtgs__players__me-toggle--disabled': hasMe && !newIsMe }"
			>
				<input
					type="checkbox"
					v-model="newIsMe"
					:disabled="hasMe && !newIsMe"
					class="mtgs__players__checkbox"
				/>
				<span class="mtgs__players__me-toggle-text">This is me</span>
				<span v-if="hasMe && !newIsMe" class="mtgs__players__me-toggle-note"
					>(already set)</span
				>
			</label>
			<Button block :disabled="!newName.trim()" @click="addPlayer">Add Player</Button>
		</div>
	</ModalSheet>

	<!-- Confirm delete -->
	<ConfirmDialog
		:open="!!deleteTarget"
		title="Delete player?"
		message="The player will be removed. Past events won't be modified, and their name will show as [Deleted]."
		confirm-label="Delete"
		@confirm="confirmDelete"
		@cancel="cancelDelete"
	/>

	<!-- Confirm import -->
	<ConfirmDialog
		:open="!!importCandidate"
		title="Replace local data?"
		:message="`The backup contains ${importCandidate?.players.length ?? 0} players and ${importCandidate?.events.length ?? 0} events. Existing data on this device will be replaced.`"
		confirm-label="Replace"
		@confirm="confirmImport"
		@cancel="cancelImport"
	/>
</template>

<style lang="scss" scoped>
.mtgs__players {
	padding: 16px;

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16px;
	}

	&__title {
		font-size: $font-xl;
		font-weight: 700;
	}

	&__add {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 4px;
		font-size: $font-sm;
		color: $color-accent;
	}

	&__empty {
		margin-top: 48px;
		font-size: $font-sm;
		text-align: center;
		color: $color-text-secondary;
	}

	&__list {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	&__row {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		border-left: 2px solid transparent;
		border-radius: $radius-md;
		background: $color-surface;

		&--me {
			border-left-color: $color-accent;
		}
	}

	&__name {
		flex: 1;
		overflow: hidden;
		font-size: $font-sm;
		text-overflow: ellipsis;
		white-space: nowrap;

		&--me {
			font-weight: 600;
		}
	}

	&__me-badge {
		font-size: $font-xs;
		font-weight: 500;
		color: $color-accent;
	}

	&__icon-btn {
		padding: 4px;
		color: $color-text-secondary;
		transition: color 0.15s;

		&--star:hover {
			color: $color-accent;
		}

		&--delete:hover {
			color: $color-danger;
		}
	}

	&__data {
		margin-top: 32px;
		padding-top: 16px;
		border-top: 1px solid $color-surface-2;
	}

	&__data-title {
		margin-bottom: 8px;
		font-size: $font-xs;
		font-weight: 400;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: $color-text-secondary;
	}

	&__data-actions {
		display: flex;
		gap: 8px;
	}

	&__data-btn {
		flex: 1;
	}

	&__file {
		display: none;
	}

	&__msg {
		margin-top: 8px;
		font-size: $font-xs;

		&--error {
			color: $color-danger;
		}

		&--success {
			color: $color-success;
		}
	}

	&__sheet {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	&__field {
		display: flex;
		flex-direction: column;
	}

	&__label {
		margin-bottom: 4px;
		font-size: $font-xs;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: $color-text-secondary;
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

	&__me-toggle {
		display: flex;
		align-items: center;
		gap: 12px;
		cursor: pointer;

		&--disabled {
			gap: 12px;
			opacity: 0.5;
			cursor: not-allowed;
		}
	}

	&__checkbox {
		width: 16px;
		height: 16px;
		accent-color: $color-accent;
	}

	&__me-toggle-text {
		font-size: $font-sm;
	}

	&__me-toggle-note {
		font-size: $font-xs;
		color: $color-text-secondary;
	}
}
</style>
