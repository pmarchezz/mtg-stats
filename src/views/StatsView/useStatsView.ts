import { ref, computed, watch } from 'vue'
import { usePlayersStore } from '@/shared/stores/players'
import { useEventsStore } from '@/shared/stores/events'
import {
	commanderRankings,
	draftRankings,
	commanderStatsForPlayer,
	draftStatsForPlayer,
	perCommanderStats,
	perColorComboStats,
	perSetStats
} from '@/shared/utils/stats'

export function useStatsView() {
	const playersStore = usePlayersStore()
	const eventsStore = useEventsStore()

	const mainTab = ref<'rankings' | 'player'>('rankings')
	const mainTabOptions = [
		{ label: 'Rankings', value: 'rankings' },
		{ label: 'Player Stats', value: 'player' }
	]

	const formatTab = ref<'commander' | 'draft'>('commander')
	const formatOptions = [
		{ label: 'Commander', value: 'commander' },
		{ label: 'Draft', value: 'draft' }
	]

	const allPlayerIds = computed(() => playersStore.players.map((player) => player.id))
	const mePlayer = computed(
		() => playersStore.players.find((player) => player.isMe === 1) ?? null
	)
	const cmdRankings = computed(() => commanderRankings(allPlayerIds.value, eventsStore.events))
	const draftRank = computed(() => draftRankings(allPlayerIds.value, eventsStore.events))

	const players = computed(() => playersStore.players)
	const selectedPlayerId = ref<string>(mePlayer.value?.id ?? playersStore.players[0]?.id ?? '')

	watch(
		() => playersStore.players,
		(updatedPlayers) => {
			if (!selectedPlayerId.value && updatedPlayers.length) {
				selectedPlayerId.value = mePlayer.value?.id ?? updatedPlayers[0].id
			}
		},
		{ immediate: true }
	)

	const cmdStats = computed(() =>
		selectedPlayerId.value
			? commanderStatsForPlayer(selectedPlayerId.value, eventsStore.events)
			: null
	)
	const draftStats = computed(() =>
		selectedPlayerId.value
			? draftStatsForPlayer(selectedPlayerId.value, eventsStore.events)
			: null
	)
	const perCmd = computed(() =>
		selectedPlayerId.value ? perCommanderStats(selectedPlayerId.value, eventsStore.events) : []
	)
	const perColor = computed(() =>
		selectedPlayerId.value ? perColorComboStats(selectedPlayerId.value, eventsStore.events) : []
	)
	const perSet = computed(() =>
		selectedPlayerId.value ? perSetStats(selectedPlayerId.value, eventsStore.events) : []
	)

	function selectPlayer(playerId: string) {
		selectedPlayerId.value = playerId
	}

	function resolvePlayerName(playerId: string): string {
		return playersStore.resolvePlayerName(playerId)
	}

	return {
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
	}
}
