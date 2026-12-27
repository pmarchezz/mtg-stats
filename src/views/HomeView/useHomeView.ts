import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayersStore } from '@/shared/stores/players'
import { useEventsStore } from '@/shared/stores/events'
import {
	commanderStatsForPlayer,
	draftStatsForPlayer,
	commanderRankings,
	draftRankings
} from '@/shared/utils/stats'

export function useHomeView() {
	const router = useRouter()
	const playersStore = usePlayersStore()
	const eventsStore = useEventsStore()

	const tab = ref<'commander' | 'draft'>('commander')
	const tabOptions = [
		{ label: 'Commander', value: 'commander' },
		{ label: 'Draft', value: 'draft' }
	]

	const mePlayer = computed(
		() => playersStore.players.find((player) => player.isMe === 1) ?? null
	)
	const hasPlayers = computed(() => playersStore.players.length > 0)

	const meCommanderStats = computed(() =>
		mePlayer.value ? commanderStatsForPlayer(mePlayer.value.id, eventsStore.events) : null
	)
	const meDraftStats = computed(() =>
		mePlayer.value ? draftStatsForPlayer(mePlayer.value.id, eventsStore.events) : null
	)

	const allPlayerIds = computed(() => playersStore.players.map((player) => player.id))
	const cmdRankings = computed(() => commanderRankings(allPlayerIds.value, eventsStore.events))
	const draftRank = computed(() => draftRankings(allPlayerIds.value, eventsStore.events))

	function resolvePlayerName(playerId: string): string {
		return playersStore.resolvePlayerName(playerId)
	}

	function goToPlayers() {
		router.push('/players')
	}

	return {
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
	}
}
