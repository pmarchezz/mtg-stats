<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import PillToggle from '@/shared/components/PillToggle/PillToggle.vue'
import Badge from '@/shared/components/Badge/Badge.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog.vue'
import { useEventsView } from './useEventsView'

const {
	filter,
	filterOptions,
	filtered,
	deleteTarget,
	requestDelete,
	cancelDelete,
	confirmDelete,
	goToEvent,
	eventLabel,
	formatDate
} = useEventsView()
</script>

<template>
	<div class="mtgs__events">
		<h1 class="mtgs__events__title">Events</h1>

		<div class="mtgs__events__filter">
			<PillToggle :options="filterOptions" v-model="filter" />
		</div>

		<div v-if="filtered.length === 0" class="mtgs__events__empty">
			No events yet. Tap + to create one.
		</div>

		<ul v-else class="mtgs__events__list">
			<li v-for="event in filtered" :key="event.id" class="mtgs__events__card">
				<button type="button" class="mtgs__events__card-body" @click="goToEvent(event.id)">
					<div class="mtgs__events__card-badges">
						<Badge :variant="event.type" />
						<Badge :variant="event.status" />
					</div>
					<p class="mtgs__events__card-title">{{ eventLabel(event) }}</p>
					<p class="mtgs__events__card-meta">
						{{ formatDate(event.date) }} · {{ event.players.length }} players
					</p>
				</button>
				<button
					class="mtgs__events__delete"
					@click.stop="requestDelete(event.id)"
					:aria-label="`Delete event`"
				>
					<Trash2 :size="15" />
				</button>
			</li>
		</ul>
	</div>

	<ConfirmDialog
		:open="!!deleteTarget"
		title="Delete event?"
		message="This event and all its data will be permanently deleted."
		@confirm="confirmDelete"
		@cancel="cancelDelete"
	/>
</template>

<style lang="scss" scoped>
.mtgs__events {
	padding: 16px;

	&__title {
		margin-bottom: 16px;
		font-size: $font-xl;
		font-weight: 700;
	}

	&__filter {
		margin-bottom: 16px;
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
		gap: 8px;
	}

	&__card {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		border-radius: $radius-lg;
		background: $color-surface;
	}

	&__card-body {
		flex: 1;
		min-width: 0;
		padding: 0;
		text-align: left;
		background: transparent;
		color: inherit;
		transition: opacity 0.15s;

		&:active {
			opacity: 0.7;
		}
	}

	&__card-badges {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 4px;
	}

	&__card-title {
		overflow: hidden;
		font-size: $font-sm;
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__card-meta {
		margin-top: 2px;
		font-size: $font-xs;
		color: $color-text-secondary;
	}

	&__delete {
		flex-shrink: 0;
		padding: 4px;
		color: $color-text-secondary;
		transition: color 0.15s;

		&:hover {
			color: $color-danger;
		}
	}
}
</style>
