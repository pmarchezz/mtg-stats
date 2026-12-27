import { describe, it, expect } from 'vitest'
import type { AppEvent, Player } from '@/shared/types'
import { parseBackup, serializeBackup } from './backup'

const players: Player[] = [
	{ id: 'p1', name: 'Alice', isMe: 1 },
	{ id: 'p2', name: 'Bob', isMe: 0 }
]

const events: AppEvent[] = [
	{
		id: 'e1',
		type: 'commander',
		date: '2026-01-01',
		status: 'closed',
		players: [
			{
				playerId: 'p1',
				commanderScryfallId: 'card-1',
				commanderName: 'Atraxa',
				commanderColors: ['W', 'U', 'B', 'G']
			},
			{
				playerId: 'p2',
				commanderScryfallId: null,
				commanderName: 'Edgar',
				commanderColors: []
			}
		],
		standings: ['p1', 'p2']
	},
	{
		id: 'e2',
		type: 'draft',
		date: '2026-01-02',
		status: 'open',
		draftType: 'set',
		setCode: 'DSK',
		setName: 'Duskmourn',
		bestOf: 3,
		players: [
			{ playerId: 'p1', colors: ['U', 'R'] },
			{ playerId: 'p2', colors: [] }
		],
		matches: [{ id: 'm1', player1Id: 'p1', player2Id: 'p2', p1Wins: 2, p2Wins: 1 }]
	}
]

describe('backup', () => {
	it('should round-trip players and both event types', () => {
		const restored = parseBackup(serializeBackup(players, events))
		expect(restored.players).toEqual(players)
		expect(restored.events).toEqual(events)
	})

	it('should reject invalid JSON', () => {
		expect(() => parseBackup('{nope')).toThrow('Not a valid JSON file')
	})

	it('should reject unsupported versions and missing collections', () => {
		expect(() => parseBackup(JSON.stringify({ version: 2, players: [], events: [] }))).toThrow(
			'Unsupported backup version'
		)
		expect(() => parseBackup(JSON.stringify({ version: 1, players: [] }))).toThrow(
			'Backup is missing players or events'
		)
	})

	it('should reject malformed events and colors', () => {
		const base = { version: 1, players: [], events: [] }
		const badEvent = {
			...base,
			events: [
				{
					id: 'e1',
					type: 'draft',
					date: '2026-01-01',
					status: 'open',
					players: [],
					matches: []
				}
			]
		}
		expect(() => parseBackup(JSON.stringify(badEvent))).toThrow('draftType')

		const badColor = {
			...base,
			events: [
				{
					id: 'e1',
					type: 'draft',
					date: '2026-01-01',
					status: 'open',
					draftType: 'cube',
					setCode: null,
					setName: null,
					bestOf: 1,
					players: [{ playerId: 'p1', colors: ['X'] }],
					matches: []
				}
			]
		}
		expect(() => parseBackup(JSON.stringify(badColor))).toThrow('unknown mana color')
	})

	it('should drop unknown fields and coerce isMe', () => {
		const withExtras = {
			version: 1,
			exportedAt: 'now',
			extra: true,
			players: [{ id: 'p1', name: 'Alice', isMe: 5, junk: 'x' }],
			events: []
		}
		const restored = parseBackup(JSON.stringify(withExtras))
		expect(restored.players).toEqual([{ id: 'p1', name: 'Alice', isMe: 0 }])
	})
})
