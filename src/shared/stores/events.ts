import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import { db } from './db'
import type { AppEvent } from '@/shared/types'

export const useEventsStore = defineStore('events', () => {
	// shallow keeps event payloads as plain objects so Dexie can structured-clone them
	const events = shallowRef<AppEvent[]>([])

	async function loadAll() {
		events.value = await db.events.orderBy('date').reverse().toArray()
	}

	async function create(data: AppEvent) {
		await db.events.add(data)
		await loadAll()
	}

	async function update(id: string, patch: Partial<AppEvent>) {
		await db.events.update(id, patch)
		await loadAll()
	}

	async function remove(id: string) {
		await db.events.delete(id)
		events.value = events.value.filter((e) => e.id !== id)
	}

	async function replaceAll(next: AppEvent[]) {
		await db.transaction('rw', db.events, async () => {
			await db.events.clear()
			await db.events.bulkAdd(next)
		})
		await loadAll()
	}

	function getById(id: string): AppEvent | undefined {
		return events.value.find((e) => e.id === id)
	}

	return { events, loadAll, create, update, remove, replaceAll, getById }
})
