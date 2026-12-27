import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useEventsStore } from '@/shared/stores/events'
import type { AppEvent } from '@/shared/types'

export function useEventsView() {
	const router = useRouter()
	const eventsStore = useEventsStore()

	const filter = ref<'all' | 'commander' | 'draft'>('all')
	const filterOptions = [
		{ label: 'All', value: 'all' },
		{ label: 'Commander', value: 'commander' },
		{ label: 'Draft', value: 'draft' }
	]

	const filtered = computed(() =>
		eventsStore.events.filter((event) => filter.value === 'all' || event.type === filter.value)
	)

	const deleteTarget = ref<string | null>(null)

	function requestDelete(eventId: string) {
		deleteTarget.value = eventId
	}

	function cancelDelete() {
		deleteTarget.value = null
	}

	async function confirmDelete() {
		if (deleteTarget.value) {
			await eventsStore.remove(deleteTarget.value)
		}
		deleteTarget.value = null
	}

	function goToEvent(eventId: string) {
		router.push(`/events/${eventId}`)
	}

	function eventLabel(event: AppEvent): string {
		if (event.type === 'draft') {
			if (event.draftType === 'set') {
				return event.setName ?? event.setCode ?? 'Set Draft'
			}
			if (event.draftType === 'chaos') {
				return 'Chaos Draft'
			}
			return 'Cube Draft'
		}
		return `${event.players.length} players`
	}

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		})
	}

	return {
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
	}
}
