import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayersStore } from '@/shared/stores/players'
import { useEventsStore } from '@/shared/stores/events'
import type {
	AppEvent,
	CommanderEvent,
	DraftEvent,
	ManaColor,
	CommanderPlayerEntry,
	DraftPlayerEntry
} from '@/shared/types'
import { MANA_COLOR_STYLES } from '@/shared/constants/manaColors'
import { todayIso } from '@/shared/utils/date'

interface ScryfallCard {
	id: string
	name: string
	color_identity?: ManaColor[]
}

interface ScryfallSearchResponse {
	data?: ScryfallCard[]
}

interface ScryfallSet {
	code: string
	name: string
	set_type: string
}

interface ScryfallSetsResponse {
	data?: ScryfallSet[]
}

interface CommanderSuggestion {
	id: string
	name: string
	colors: ManaColor[]
}

interface CommanderSelected {
	id: string | null
	name: string
	colors: ManaColor[]
}

interface CommanderEntry {
	playerId: string
	query: string
	suggestions: CommanderSuggestion[]
	selected: CommanderSelected | null
	debounceTimer: ReturnType<typeof setTimeout> | undefined
}

interface SetOption {
	code: string
	name: string
}

const MANA_COLORS: ManaColor[] = ['W', 'U', 'B', 'R', 'G', 'C']

const EVENT_TYPE_OPTIONS = ['commander', 'draft'] as const
type EventType = (typeof EVENT_TYPE_OPTIONS)[number]

const DRAFT_TYPE_OPTIONS = [
	{ label: 'Set', value: 'set' },
	{ label: 'Chaos', value: 'chaos' },
	{ label: 'Cube', value: 'cube' }
]

const BEST_OF_OPTIONS = [
	{ label: 'Best of 1', value: '1' },
	{ label: 'Best of 3', value: '3' }
]

export function useCreateEvent(props: { id?: string }) {
	const router = useRouter()
	const playersStore = usePlayersStore()
	const eventsStore = useEventsStore()

	const editing = computed(() => !!props.id)
	const existingEvent = computed<AppEvent | undefined>(() =>
		props.id ? eventsStore.getById(props.id) : undefined
	)

	// ---- Step 1 ----
	const step = ref<1 | 2>(1)
	const eventType = ref<EventType>('commander')
	const eventDate = ref(todayIso())
	const selectedPlayerIds = ref<Set<string>>(new Set())

	const canProceed = computed(() => selectedPlayerIds.value.size >= 2)

	function togglePlayer(playerId: string) {
		if (selectedPlayerIds.value.has(playerId)) {
			selectedPlayerIds.value.delete(playerId)
		} else {
			selectedPlayerIds.value.add(playerId)
		}
	}

	function selectEventType(type: EventType) {
		eventType.value = type
	}

	// ---- Step 2: Commander ----
	const commanderEntries = ref<CommanderEntry[]>([])
	const commanderError = ref('')

	function syncCommanderEntries() {
		const previous = new Map(commanderEntries.value.map((entry) => [entry.playerId, entry]))
		commanderEntries.value = [...selectedPlayerIds.value].map((playerId) => {
			const oldEntry = previous.get(playerId)
			return (
				oldEntry ?? {
					playerId,
					query: '',
					suggestions: [],
					selected: null,
					debounceTimer: undefined
				}
			)
		})
	}

	// cached previous commanders from local events
	function previousCommandersForPlayer(playerId: string): CommanderSelected[] {
		const seen = new Map<string, CommanderSelected>()
		for (const event of eventsStore.events) {
			if (event.type !== 'commander') {
				continue
			}
			const playerEntry = event.players.find((player) => player.playerId === playerId)
			if (!playerEntry) {
				continue
			}
			const key = playerEntry.commanderScryfallId ?? playerEntry.commanderName
			if (!seen.has(key)) {
				seen.set(key, {
					id: playerEntry.commanderScryfallId,
					name: playerEntry.commanderName,
					colors: playerEntry.commanderColors
				})
			}
		}
		return [...seen.values()]
	}

	function commanderSuggestionsFor(playerId: string): CommanderSuggestion[] {
		return previousCommandersForPlayer(playerId).map((commander) => ({
			id: commander.id ?? '',
			name: commander.name,
			colors: commander.colors
		}))
	}

	function onCommanderInput(entry: CommanderEntry) {
		if (entry.selected && entry.query !== entry.selected.name) {
			entry.selected = null
		}
		clearTimeout(entry.debounceTimer)
		const query = entry.query.trim()
		if (!query) {
			entry.suggestions = commanderSuggestionsFor(entry.playerId)
			return
		}
		if (query.length < 3) {
			entry.suggestions = []
			return
		}
		entry.debounceTimer = setTimeout(async () => {
			try {
				commanderError.value = ''
				const res = await fetch(
					`https://api.scryfall.com/cards/search?q=is%3Acommander+name%3A${encodeURIComponent(query)}&order=name`
				)
				if (!res.ok) {
					entry.suggestions = []
					return
				}
				const data = (await res.json()) as ScryfallSearchResponse
				entry.suggestions = (data.data ?? []).slice(0, 8).map((card) => ({
					id: card.id,
					name: card.name,
					colors: card.color_identity ?? []
				}))
			} catch {
				commanderError.value =
					"Couldn't reach Scryfall — type the commander name and continue."
				entry.suggestions = []
			}
		}, 300)
	}

	function selectCommander(entry: CommanderEntry, suggestion: CommanderSuggestion) {
		entry.selected = {
			id: suggestion.id || null,
			name: suggestion.name,
			colors: [...suggestion.colors]
		}
		entry.query = suggestion.name
		entry.suggestions = []
	}

	function onCommanderFocus(entry: CommanderEntry) {
		if (!entry.query) {
			entry.suggestions = commanderSuggestionsFor(entry.playerId)
		}
	}

	// ---- Step 2: Draft ----
	const draftType = ref<'set' | 'chaos' | 'cube'>('set')
	const bestOf = ref<'1' | '3'>('1')
	const setQuery = ref('')
	const setResults = ref<SetOption[]>([])
	const selectedSet = ref<SetOption | null>(null)
	const showSetDropdown = ref(false)
	const setsError = ref('')

	let cachedSets: SetOption[] | null = null

	async function loadSets() {
		if (cachedSets) {
			setResults.value = cachedSets
			return
		}
		try {
			const res = await fetch('https://api.scryfall.com/sets')
			if (!res.ok) {
				setsError.value = "Couldn't load sets from Scryfall."
				return
			}
			const data = (await res.json()) as ScryfallSetsResponse
			cachedSets = (data.data ?? [])
				.filter((set) => set.set_type === 'expansion' || set.set_type === 'core')
				.map((set) => ({ code: set.code.toUpperCase(), name: set.name }))
			setResults.value = cachedSets
		} catch {
			setsError.value = "Couldn't load sets from Scryfall — check your connection."
		}
	}

	const filteredSets = computed(() => {
		if (!setQuery.value.trim()) {
			return setResults.value.slice(0, 30)
		}
		const query = setQuery.value.toLowerCase()
		return setResults.value
			.filter(
				(set) =>
					set.name.toLowerCase().includes(query) || set.code.toLowerCase().includes(query)
			)
			.slice(0, 20)
	})

	function selectSet(set: SetOption) {
		selectedSet.value = set
		setQuery.value = set.name
		showSetDropdown.value = false
	}

	function openSetDropdown() {
		showSetDropdown.value = true
	}

	const setMissing = computed(
		() => eventType.value === 'draft' && draftType.value === 'set' && !selectedSet.value
	)

	const draftPlayerColors = ref<Record<string, ManaColor[]>>({})

	function syncDraftPlayerColors() {
		const next: Record<string, ManaColor[]> = {}
		for (const playerId of selectedPlayerIds.value) {
			next[playerId] = draftPlayerColors.value[playerId]
				? [...draftPlayerColors.value[playerId]]
				: []
		}
		draftPlayerColors.value = next
	}

	function hideCommanderSuggestions(entry: CommanderEntry) {
		setTimeout(() => {
			entry.suggestions = []
		}, 150)
	}

	function hideSetDropdown() {
		setTimeout(() => {
			showSetDropdown.value = false
		}, 150)
	}

	function toggleColor(playerId: string, color: ManaColor) {
		const colors = draftPlayerColors.value[playerId]
		const index = colors.indexOf(color)
		if (index >= 0) {
			colors.splice(index, 1)
		} else {
			colors.push(color)
		}
	}

	function swatchStyle(playerId: string, color: ManaColor) {
		const selected = draftPlayerColors.value[playerId]?.includes(color)
		return {
			backgroundColor: selected ? MANA_COLOR_STYLES[color].fill : 'transparent',
			color: selected ? MANA_COLOR_STYLES[color].text : '#9ca3af',
			borderColor: selected ? MANA_COLOR_STYLES[color].border : '#374151'
		}
	}

	// ---- Edit mode: prefill from existing event ----
	let prefilled = false

	watch(
		existingEvent,
		(event) => {
			if (!event || prefilled) {
				return
			}
			prefilled = true
			eventType.value = event.type
			eventDate.value = event.date
			selectedPlayerIds.value = new Set(event.players.map((player) => player.playerId))
			if (event.type === 'commander') {
				syncCommanderEntries()
				commanderEntries.value = commanderEntries.value.map((entry) => {
					const found = event.players.find((player) => player.playerId === entry.playerId)
					if (!found) {
						return entry
					}
					return {
						...entry,
						query: found.commanderName,
						selected: {
							id: found.commanderScryfallId,
							name: found.commanderName,
							colors: [...found.commanderColors]
						}
					}
				})
			} else {
				draftType.value = event.draftType
				bestOf.value = event.bestOf === 3 ? '3' : '1'
				if (event.setCode && event.setName) {
					selectedSet.value = { code: event.setCode, name: event.setName }
				}
				setQuery.value = event.setName ?? event.setCode ?? ''
				syncDraftPlayerColors()
				for (const playerEntry of event.players) {
					draftPlayerColors.value[playerEntry.playerId] = [...playerEntry.colors]
				}
				if (event.draftType === 'set') {
					loadSets()
				}
			}
		},
		{ immediate: true }
	)

	// ---- Navigation ----
	function goBack() {
		if (step.value === 1) {
			router.back()
		} else {
			step.value = 1
		}
	}

	function goToPlayers() {
		router.push('/players')
	}

	function goToStep2() {
		if (!canProceed.value) {
			return
		}
		if (eventType.value === 'commander') {
			syncCommanderEntries()
		} else {
			syncDraftPlayerColors()
			loadSets()
		}
		step.value = 2
	}

	function buildCommanderPlayers(): CommanderPlayerEntry[] {
		return commanderEntries.value.map((entry) => ({
			playerId: entry.playerId,
			commanderScryfallId: entry.selected?.id ?? null,
			commanderName: (entry.selected?.name ?? entry.query.trim()) || '(Unknown)',
			commanderColors: [...(entry.selected?.colors ?? [])]
		}))
	}

	function buildDraftPlayers(): DraftPlayerEntry[] {
		return [...selectedPlayerIds.value].map((playerId) => {
			const colors = [...(draftPlayerColors.value[playerId] ?? [])]
			colors.sort()
			return {
				playerId,
				colors
			}
		})
	}

	async function createEvent() {
		if (editing.value && existingEvent.value) {
			const old = existingEvent.value
			if (old.type === 'commander') {
				const players = buildCommanderPlayers()
				const ids = new Set(players.map((player) => player.playerId))
				const standings = old.standings.filter((playerId) => ids.has(playerId))
				await eventsStore.update(old.id, { date: eventDate.value, players, standings })
			} else {
				const players = buildDraftPlayers()
				const ids = new Set(players.map((player) => player.playerId))
				const matches = old.matches.filter(
					(match) => ids.has(match.player1Id) && ids.has(match.player2Id)
				)
				const patch: Partial<DraftEvent> = {
					date: eventDate.value,
					draftType: draftType.value,
					setCode: draftType.value === 'set' ? (selectedSet.value?.code ?? null) : null,
					setName: draftType.value === 'set' ? (selectedSet.value?.name ?? null) : null,
					bestOf: bestOf.value === '3' ? 3 : 1,
					players,
					matches
				}
				await eventsStore.update(old.id, patch)
			}
			router.replace(`/events/${old.id}`)
			return
		}

		const id = crypto.randomUUID()
		if (eventType.value === 'commander') {
			const event: CommanderEvent = {
				id,
				type: 'commander',
				date: eventDate.value,
				status: 'open',
				players: buildCommanderPlayers(),
				standings: []
			}
			await eventsStore.create(event)
		} else {
			const event: DraftEvent = {
				id,
				type: 'draft',
				date: eventDate.value,
				status: 'open',
				draftType: draftType.value,
				setCode: draftType.value === 'set' ? (selectedSet.value?.code ?? null) : null,
				setName: draftType.value === 'set' ? (selectedSet.value?.name ?? null) : null,
				bestOf: bestOf.value === '3' ? 3 : 1,
				players: buildDraftPlayers(),
				matches: []
			}
			await eventsStore.create(event)
		}
		router.replace('/events')
	}

	return {
		editing,
		step,
		eventType,
		eventTypeOptions: EVENT_TYPE_OPTIONS,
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
		draftTypeOptions: DRAFT_TYPE_OPTIONS,
		bestOf,
		bestOfOptions: BEST_OF_OPTIONS,
		setQuery,
		filteredSets,
		showSetDropdown,
		openSetDropdown,
		selectSet,
		hideSetDropdown,
		setsError,
		setMissing,
		manaColors: MANA_COLORS,
		toggleColor,
		swatchStyle,
		goBack,
		goToPlayers,
		goToStep2,
		createEvent
	}
}
