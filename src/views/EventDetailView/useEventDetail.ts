import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useSortable } from '@vueuse/integrations/useSortable'
import { useEventsStore } from '@/shared/stores/events'
import { usePlayersStore } from '@/shared/stores/players'
import type { AppEvent, CommanderEvent, DraftEvent, Match } from '@/shared/types'

interface MatchPlayerOption {
	label: string
	value: string
	disabled?: boolean
}

interface DraftStanding {
	playerId: string
	matchWins: number
	gameWins: number
}

export function useEventDetail(props: { id: string }) {
	const router = useRouter()
	const eventsStore = useEventsStore()
	const playersStore = usePlayersStore()

	const event = computed<AppEvent | undefined>(() => eventsStore.getById(props.id))
	const commanderEvent = computed<CommanderEvent | null>(() => {
		const current = event.value
		return current?.type === 'commander' ? current : null
	})
	const draftEvent = computed<DraftEvent | null>(() => {
		const current = event.value
		return current?.type === 'draft' ? current : null
	})

	const commanderPlayers = computed(() => commanderEvent.value?.players ?? [])
	const draftPlayers = computed(() => draftEvent.value?.players ?? [])
	const draftMatches = computed(() => draftEvent.value?.matches ?? [])

	// ---- Commander standings ----
	const standingsList = ref<HTMLUListElement | null>(null)
	const standingsOrder = ref<string[]>([])

	function computeStandingsOrder(commander: CommanderEvent): string[] {
		const playerIds = commander.players.map((player) => player.playerId)
		const ordered = commander.standings.filter((playerId) => playerIds.includes(playerId))
		const assigned = new Set(ordered)
		return [...ordered, ...playerIds.filter((playerId) => !assigned.has(playerId))]
	}

	watch(
		() => {
			const current = event.value
			if (!current || current.type !== 'commander') return ''
			return `${current.id}|${current.standings.join(',')}|${current.players.map((player) => player.playerId).join(',')}`
		},
		() => {
			const current = event.value
			if (current && current.type === 'commander') {
				standingsOrder.value = computeStandingsOrder(current)
			}
		},
		{ immediate: true }
	)

	function saveStandingsOrder() {
		const current = event.value
		if (!current || current.type !== 'commander') return
		eventsStore.update(current.id, { standings: [...standingsOrder.value] })
	}

	function moveStanding(index: number, delta: number) {
		const targetIndex = index + delta
		if (targetIndex < 0 || targetIndex >= standingsOrder.value.length) return
		const next = [...standingsOrder.value]
		const [playerId] = next.splice(index, 1)
		next.splice(targetIndex, 0, playerId)
		standingsOrder.value = next
		saveStandingsOrder()
		nextTick(() => {
			standingsList.value
				?.querySelector<HTMLButtonElement>(`[data-player-id="${playerId}"]`)
				?.focus()
		})
	}

	useSortable(standingsList, standingsOrder, {
		handle: '.mtgs__event__drag-handle',
		animation: 150,
		watchElement: true,
		onEnd: saveStandingsOrder
	})

	// ---- Draft matches ----
	const showMatchSheet = ref(false)
	const editingMatchId = ref<string | null>(null)
	const matchP1 = ref('')
	const matchP2 = ref('')
	const p1Wins = ref(0)
	const p2Wins = ref(0)
	const deleteMatchId = ref<string | null>(null)

	const maxScore = computed(() => (draftEvent.value?.bestOf === 1 ? 1 : 2))
	const bestOfLabel = computed(() => (draftEvent.value?.bestOf === 1 ? '1' : '3'))

	const validScores = computed<[number, number][]>(() =>
		draftEvent.value?.bestOf === 1
			? [
					[1, 0],
					[0, 1]
				]
			: [
					[2, 0],
					[2, 1],
					[1, 1],
					[1, 2],
					[0, 2]
				]
	)

	const scoreIsValid = computed(() =>
		validScores.value.some(
			([player1Wins, player2Wins]) =>
				player1Wins === p1Wins.value && player2Wins === p2Wins.value
		)
	)

	const canSaveMatch = computed(
		() =>
			!!matchP1.value &&
			!!matchP2.value &&
			matchP1.value !== matchP2.value &&
			scoreIsValid.value
	)

	const matchP1Name = computed(
		() => (matchP1.value && playersStore.resolvePlayerName(matchP1.value)) || 'Player 1'
	)
	const matchP2Name = computed(
		() => (matchP2.value && playersStore.resolvePlayerName(matchP2.value)) || 'Player 2'
	)

	function adjustScore(side: 1 | 2, delta: number) {
		const target = side === 1 ? p1Wins : p2Wins
		target.value = Math.min(maxScore.value, Math.max(0, target.value + delta))
	}

	function matchPlayerOptions(excludeId: string): MatchPlayerOption[] {
		const draft = draftEvent.value
		if (!draft) return []
		return [
			{ label: 'Select…', value: '' },
			...draft.players.map((player) => ({
				label: playersStore.resolvePlayerName(player.playerId),
				value: player.playerId,
				disabled: player.playerId === excludeId
			}))
		]
	}

	const matchP1Options = computed(() => matchPlayerOptions(matchP2.value))
	const matchP2Options = computed(() => matchPlayerOptions(matchP1.value))

	function openAddMatch() {
		editingMatchId.value = null
		matchP1.value = ''
		matchP2.value = ''
		p1Wins.value = 0
		p2Wins.value = 0
		showMatchSheet.value = true
	}

	function openEditMatch(match: Match) {
		editingMatchId.value = match.id
		matchP1.value = match.player1Id
		matchP2.value = match.player2Id
		p1Wins.value = match.p1Wins
		p2Wins.value = match.p2Wins
		showMatchSheet.value = true
	}

	async function saveMatch() {
		const draft = draftEvent.value
		if (!canSaveMatch.value || !draft) return
		let matches: Match[]
		if (editingMatchId.value) {
			matches = draft.matches.map((match) =>
				match.id === editingMatchId.value
					? {
							...match,
							player1Id: matchP1.value,
							player2Id: matchP2.value,
							p1Wins: p1Wins.value,
							p2Wins: p2Wins.value
						}
					: match
			)
		} else {
			matches = [
				...draft.matches,
				{
					id: crypto.randomUUID(),
					player1Id: matchP1.value,
					player2Id: matchP2.value,
					p1Wins: p1Wins.value,
					p2Wins: p2Wins.value
				}
			]
		}
		await eventsStore.update(draft.id, { matches })
		showMatchSheet.value = false
	}

	async function confirmDeleteMatch() {
		const draft = draftEvent.value
		if (!deleteMatchId.value || !draft) return
		await eventsStore.update(draft.id, {
			matches: draft.matches.filter((match) => match.id !== deleteMatchId.value)
		})
		deleteMatchId.value = null
	}

	// Draft live standings: match wins desc, then game wins
	const draftLiveStandings = computed<DraftStanding[]>(() => {
		const draft = draftEvent.value
		if (!draft) return []
		const stats = draft.players.map((player) => {
			let matchWins = 0
			let gameWins = 0
			for (const match of draft.matches) {
				if (match.player1Id === player.playerId) {
					if (match.p1Wins > match.p2Wins) matchWins++
					gameWins += match.p1Wins
				} else if (match.player2Id === player.playerId) {
					if (match.p2Wins > match.p1Wins) matchWins++
					gameWins += match.p2Wins
				}
			}
			return { playerId: player.playerId, matchWins, gameWins }
		})
		return stats.sort(
			(first, second) =>
				second.matchWins - first.matchWins || second.gameWins - first.gameWins
		)
	})

	// ---- Close / reopen ----
	async function requestClose() {
		if (!event.value) return
		await eventsStore.update(event.value.id, { status: 'closed' })
	}

	async function reopen() {
		if (!event.value) return
		await eventsStore.update(event.value.id, { status: 'open' })
	}

	function formatDate(iso: string) {
		return new Date(iso).toLocaleDateString(undefined, {
			weekday: 'short',
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		})
	}

	return {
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
	}
}
