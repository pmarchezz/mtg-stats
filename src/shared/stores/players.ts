import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import { db } from './db'
import type { Player } from '@/shared/types'

export const usePlayersStore = defineStore('players', () => {
	// shallow keeps player rows as plain objects so Dexie can structured-clone them
	const players = shallowRef<Player[]>([])

	async function loadAll() {
		players.value = await db.players.toArray()
	}

	async function add(name: string, isMe: boolean) {
		const player: Player = {
			id: crypto.randomUUID(),
			name: name.trim(),
			isMe: isMe ? 1 : 0
		}
		if (isMe) {
			// clear any existing isMe
			const existing = players.value.filter((p) => p.isMe === 1)
			for (const p of existing) {
				await db.players.update(p.id, { isMe: 0 })
			}
		}
		await db.players.add(player)
		await loadAll()
	}

	async function remove(id: string) {
		await db.players.delete(id)
		players.value = players.value.filter((p) => p.id !== id)
	}

	async function setAsMe(id: string) {
		// clear existing
		const existing = players.value.filter((p) => p.isMe === 1)
		for (const p of existing) {
			await db.players.update(p.id, { isMe: 0 })
		}
		await db.players.update(id, { isMe: 1 })
		await loadAll()
	}

	async function replaceAll(next: Player[]) {
		await db.transaction('rw', db.players, async () => {
			await db.players.clear()
			await db.players.bulkAdd(next)
		})
		await loadAll()
	}

	function resolvePlayerName(id: string): string {
		return players.value.find((p) => p.id === id)?.name ?? '[Deleted]'
	}

	return { players, loadAll, add, remove, setAsMe, replaceAll, resolvePlayerName }
})
