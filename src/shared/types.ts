// ---------- shared primitives ----------

export type ManaColor = 'W' | 'U' | 'B' | 'R' | 'G' | 'C'

export interface Player {
	id: string
	name: string
	isMe: 0 | 1 // IndexedDB-indexable boolean
}

// ---------- event sub-types ----------

export interface CommanderPlayerEntry {
	playerId: string
	commanderScryfallId: string | null
	commanderName: string
	commanderColors: ManaColor[]
}

export interface DraftPlayerEntry {
	playerId: string
	colors: ManaColor[]
}

export interface Match {
	id: string
	player1Id: string
	player2Id: string
	p1Wins: number
	p2Wins: number
}

// ---------- events ----------

export interface BaseEvent {
	id: string
	date: string // ISO date string YYYY-MM-DD
	status: 'open' | 'closed'
}

export interface CommanderEvent extends BaseEvent {
	type: 'commander'
	players: CommanderPlayerEntry[]
	standings: string[] // ordered playerIds, index 0 = 1st
}

export interface DraftEvent extends BaseEvent {
	type: 'draft'
	draftType: 'set' | 'chaos' | 'cube'
	setCode: string | null
	setName: string | null
	bestOf: 1 | 3
	players: DraftPlayerEntry[]
	matches: Match[]
}

export type AppEvent = CommanderEvent | DraftEvent
