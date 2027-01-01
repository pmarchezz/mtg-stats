import { ref, shallowRef, computed } from 'vue'
import { usePlayersStore } from '@/shared/stores/players'
import { useEventsStore } from '@/shared/stores/events'
import { serializeBackup, parseBackup, type RestoredData } from '@/shared/utils/backup'
import { todayIso } from '@/shared/utils/date'

export function usePlayersView() {
	const store = usePlayersStore()
	const eventsStore = useEventsStore()

	const players = computed(() => store.players)

	const showAdd = ref(false)
	const newName = ref('')
	const newIsMe = ref(false)
	const hasMe = computed(() => store.players.some((player) => player.isMe === 1))

	function openAdd() {
		showAdd.value = true
	}

	function closeAdd() {
		showAdd.value = false
	}

	async function addPlayer() {
		if (!newName.value.trim()) {
			return
		}
		await store.add(newName.value, newIsMe.value)
		newName.value = ''
		newIsMe.value = false
		showAdd.value = false
	}

	function setAsMe(playerId: string) {
		store.setAsMe(playerId)
	}

	const deleteTarget = ref<string | null>(null)

	function requestDelete(playerId: string) {
		deleteTarget.value = playerId
	}

	function cancelDelete() {
		deleteTarget.value = null
	}

	async function confirmDelete() {
		if (deleteTarget.value) {
			await store.remove(deleteTarget.value)
		}
		deleteTarget.value = null
	}

	const fileInput = ref<HTMLInputElement | null>(null)
	const importCandidate = shallowRef<RestoredData | null>(null)
	const dataMessage = ref('')
	const dataError = ref('')

	function exportData() {
		const blob = new Blob([serializeBackup(store.players, eventsStore.events)], {
			type: 'application/json'
		})
		const url = URL.createObjectURL(blob)
		const anchor = document.createElement('a')
		anchor.href = url
		anchor.download = `mtg-stats-${todayIso()}.json`
		anchor.click()
		URL.revokeObjectURL(url)
	}

	async function onFilePicked(changeEvent: Event) {
		const input = changeEvent.target as HTMLInputElement
		const file = input.files?.[0]
		input.value = ''
		if (!file) {
			return
		}
		dataError.value = ''
		dataMessage.value = ''
		try {
			importCandidate.value = parseBackup(await file.text())
		} catch (error) {
			dataError.value = error instanceof Error ? error.message : 'Could not read the file'
		}
	}

	function cancelImport() {
		importCandidate.value = null
	}

	async function confirmImport() {
		if (!importCandidate.value) {
			return
		}
		await store.replaceAll(importCandidate.value.players)
		await eventsStore.replaceAll(importCandidate.value.events)
		importCandidate.value = null
		dataMessage.value = 'Backup imported.'
	}

	return {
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
	}
}
