import type { AppEvent, BaseEvent, ManaColor, Player } from '@/shared/types'

export interface BackupData {
	version: 1
	exportedAt: string
	players: Player[]
	events: AppEvent[]
}

export interface RestoredData {
	players: Player[]
	events: AppEvent[]
}

const MANA_COLORS: ManaColor[] = ['W', 'U', 'B', 'R', 'G', 'C']

export function serializeBackup(players: Player[], events: AppEvent[]): string {
	const data: BackupData = {
		version: 1,
		exportedAt: new Date().toISOString(),
		players,
		events
	}
	return JSON.stringify(data, null, 2)
}

export function parseBackup(text: string): RestoredData {
	let raw: unknown
	try {
		raw = JSON.parse(text)
	} catch {
		throw new Error('Not a valid JSON file')
	}
	if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
		throw new Error('Backup must be a JSON object')
	}
	const top = raw as Record<string, unknown>
	if (top.version !== 1) throw new Error('Unsupported backup version')
	if (!Array.isArray(top.players) || !Array.isArray(top.events)) {
		throw new Error('Backup is missing players or events')
	}
	return {
		players: top.players.map(parsePlayer),
		events: top.events.map(parseEvent)
	}
}

function asObject(value: unknown, field: string): Record<string, unknown> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		throw new Error(`Invalid backup: ${field} must be an object`)
	}
	return value as Record<string, unknown>
}

function reqString(value: unknown, field: string): string {
	if (typeof value !== 'string') throw new Error(`Invalid backup: ${field} must be a string`)
	return value
}

function optString(value: unknown, field: string): string | null {
	if (value === null || value === undefined) return null
	return reqString(value, field)
}

function reqNumber(value: unknown, field: string): number {
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		throw new Error(`Invalid backup: ${field} must be a number`)
	}
	return value
}

function parseColors(value: unknown, field: string): ManaColor[] {
	if (!Array.isArray(value)) throw new Error(`Invalid backup: ${field} must be an array`)
	return value.map((color) => {
		if (!MANA_COLORS.includes(color as ManaColor)) {
			throw new Error(`Invalid backup: unknown mana color in ${field}`)
		}
		return color as ManaColor
	})
}

function parsePlayer(value: unknown): Player {
	const record = asObject(value, 'player')
	return {
		id: reqString(record.id, 'player.id'),
		name: reqString(record.name, 'player.name'),
		isMe: record.isMe === 1 ? 1 : 0
	}
}

function parseBase(value: Record<string, unknown>): BaseEvent {
	const status = value.status
	if (status !== 'open' && status !== 'closed') {
		throw new Error('Invalid backup: event.status must be open or closed')
	}
	return {
		id: reqString(value.id, 'event.id'),
		date: reqString(value.date, 'event.date'),
		status
	}
}

function parseEvent(value: unknown): AppEvent {
	const event = asObject(value, 'event')
	const base = parseBase(event)
	if (!Array.isArray(event.players))
		throw new Error('Invalid backup: event.players must be an array')
	const players = event.players

	if (event.type === 'commander') {
		return {
			...base,
			type: 'commander',
			players: players.map((player, index) => {
				const entry = asObject(player, `event.players[${index}]`)
				return {
					playerId: reqString(entry.playerId, `event.players[${index}].playerId`),
					commanderScryfallId: optString(
						entry.commanderScryfallId,
						`event.players[${index}].commanderScryfallId`
					),
					commanderName: reqString(
						entry.commanderName,
						`event.players[${index}].commanderName`
					),
					commanderColors: parseColors(
						entry.commanderColors,
						`event.players[${index}].commanderColors`
					)
				}
			}),
			standings: Array.isArray(event.standings)
				? event.standings.map((id, index) => reqString(id, `event.standings[${index}]`))
				: []
		}
	}

	if (event.type === 'draft') {
		const draftType = event.draftType
		if (draftType !== 'set' && draftType !== 'chaos' && draftType !== 'cube') {
			throw new Error('Invalid backup: event.draftType must be set, chaos or cube')
		}
		if (event.bestOf !== 1 && event.bestOf !== 3) {
			throw new Error('Invalid backup: event.bestOf must be 1 or 3')
		}
		if (!Array.isArray(event.matches))
			throw new Error('Invalid backup: event.matches must be an array')
		return {
			...base,
			type: 'draft',
			draftType,
			setCode: optString(event.setCode, 'event.setCode'),
			setName: optString(event.setName, 'event.setName'),
			bestOf: event.bestOf,
			players: players.map((player, index) => {
				const entry = asObject(player, `event.players[${index}]`)
				return {
					playerId: reqString(entry.playerId, `event.players[${index}].playerId`),
					colors: parseColors(entry.colors, `event.players[${index}].colors`)
				}
			}),
			matches: event.matches.map((matchEntry, index) => {
				const match = asObject(matchEntry, `event.matches[${index}]`)
				return {
					id: reqString(match.id, `event.matches[${index}].id`),
					player1Id: reqString(match.player1Id, `event.matches[${index}].player1Id`),
					player2Id: reqString(match.player2Id, `event.matches[${index}].player2Id`),
					p1Wins: reqNumber(match.p1Wins, `event.matches[${index}].p1Wins`),
					p2Wins: reqNumber(match.p2Wins, `event.matches[${index}].p2Wins`)
				}
			})
		}
	}

	throw new Error('Invalid backup: event.type must be commander or draft')
}
