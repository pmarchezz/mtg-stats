import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { db } from './db'
import { usePlayersStore } from './players'
import { useEventsStore } from './events'
import type { CommanderEvent, DraftEvent } from '@/shared/types'

beforeEach(async () => {
	await db.players.clear()
	await db.events.clear()
	setActivePinia(createPinia())
})

describe('players store', () => {
	it('should keep exactly one me player and allow switching', async () => {
		const store = usePlayersStore()
		await store.add('Alice', true)
		await store.add('Bob', true)
		await store.loadAll()
		expect(
			store.players.filter((player) => player.isMe === 1).map((player) => player.name)
		).toEqual(['Bob'])

		const alice = store.players.find((player) => player.name === 'Alice')!
		await store.setAsMe(alice.id)
		expect(
			store.players.filter((player) => player.isMe === 1).map((player) => player.name)
		).toEqual(['Alice'])
	})

	it('should resolve deleted player names to [Deleted]', async () => {
		const store = usePlayersStore()
		await store.add('Alice', false)
		await store.loadAll()
		const id = store.players[0].id
		await store.remove(id)
		expect(store.resolvePlayerName(id)).toBe('[Deleted]')
	})

	it('should replace all players on import', async () => {
		const store = usePlayersStore()
		await store.add('Old', false)
		await store.replaceAll([{ id: 'n1', name: 'New', isMe: 1 }])
		expect(store.players).toEqual([{ id: 'n1', name: 'New', isMe: 1 }])
	})
})

describe('events store', () => {
	const event: CommanderEvent = {
		id: 'e1',
		type: 'commander',
		date: '2026-01-01',
		status: 'open',
		players: [
			{ playerId: 'p1', commanderScryfallId: null, commanderName: 'X', commanderColors: [] }
		],
		standings: []
	}

	it('should create, update and remove events', async () => {
		const store = useEventsStore()
		await store.create(event)
		expect(store.events).toHaveLength(1)

		await store.update('e1', { status: 'closed', standings: ['p1'] })
		expect(store.getById('e1')).toMatchObject({ status: 'closed', standings: ['p1'] })

		await store.remove('e1')
		expect(store.events).toHaveLength(0)
	})

	it('should replace all events on import and sort by date desc', async () => {
		const store = useEventsStore()
		await store.create({ ...event, id: 'old', date: '2025-01-01' })
		await store.replaceAll([{ ...event, id: 'new', date: '2026-05-05' }])
		expect(store.events.map((e) => e.id)).toEqual(['new'])
	})

	it('should persist draft matches patched from reactive store state', async () => {
		const store = useEventsStore()
		const draft: DraftEvent = {
			id: 'd1',
			type: 'draft',
			date: '2026-01-02',
			status: 'open',
			draftType: 'chaos',
			setCode: null,
			setName: null,
			bestOf: 3,
			players: [
				{ playerId: 'p1', colors: [] },
				{ playerId: 'p2', colors: [] },
				{ playerId: 'p3', colors: [] }
			],
			matches: []
		}
		await store.create(draft)
		const current = store.getById('d1') as DraftEvent
		await store.update('d1', {
			matches: [
				...current.matches,
				{ id: 'm1', player1Id: 'p1', player2Id: 'p2', p1Wins: 2, p2Wins: 1 }
			]
		})
		const second = store.getById('d1') as DraftEvent
		await store.update('d1', {
			matches: [
				...second.matches,
				{ id: 'm2', player1Id: 'p2', player2Id: 'p3', p1Wins: 2, p2Wins: 0 }
			]
		})
		expect((store.getById('d1') as DraftEvent).matches).toHaveLength(2)
	})
})
