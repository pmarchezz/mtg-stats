import type { AppEvent, CommanderEvent, DraftEvent, ManaColor } from '@/shared/types'

// ---------- Commander ----------

export interface CommanderPlayerStats {
	playerId: string
	gamesPlayed: number
	wins: number
	avgPlacement: number
}

export function commanderStatsForPlayer(
	playerId: string,
	events: AppEvent[]
): CommanderPlayerStats {
	const relevant = events.filter(
		(event): event is CommanderEvent =>
			event.type === 'commander' &&
			event.status === 'closed' &&
			event.players.some((player) => player.playerId === playerId)
	)
	const gamesPlayed = relevant.length
	let wins = 0
	let totalPlacement = 0
	for (const e of relevant) {
		const idx = e.standings.indexOf(playerId)
		if (idx === 0) wins++
		totalPlacement += idx + 1
	}
	const avgPlacement = gamesPlayed > 0 ? totalPlacement / gamesPlayed : 0
	return { playerId, gamesPlayed, wins, avgPlacement }
}

export type CommanderRankEntry = CommanderPlayerStats

export function commanderRankings(playerIds: string[], events: AppEvent[]): CommanderRankEntry[] {
	return playerIds
		.map((id) => commanderStatsForPlayer(id, events))
		.sort(
			(entryA, entryB) =>
				Number(entryB.gamesPlayed > 0) - Number(entryA.gamesPlayed > 0) ||
				entryB.wins - entryA.wins ||
				entryA.avgPlacement - entryB.avgPlacement
		)
}

// ---------- Draft ----------

export interface DraftPlayerStats {
	playerId: string
	matchesPlayed: number
	wins: number
	draws: number
	losses: number
	winrate: number
}

export function draftStatsForPlayer(playerId: string, events: AppEvent[]): DraftPlayerStats {
	const relevant = events.filter(
		(event): event is DraftEvent =>
			event.type === 'draft' &&
			event.status === 'closed' &&
			event.players.some((player) => player.playerId === playerId)
	)
	let matchesPlayed = 0
	let wins = 0
	let draws = 0
	let losses = 0
	for (const e of relevant) {
		for (const m of e.matches) {
			if (m.player1Id !== playerId && m.player2Id !== playerId) continue
			matchesPlayed++
			const myWins = m.player1Id === playerId ? m.p1Wins : m.p2Wins
			const oppWins = m.player1Id === playerId ? m.p2Wins : m.p1Wins
			if (myWins > oppWins) wins++
			else if (myWins === oppWins) draws++
			else losses++
		}
	}
	const winrate = matchesPlayed > 0 ? (wins + 0.5 * draws) / matchesPlayed : 0
	return { playerId, matchesPlayed, wins, draws, losses, winrate }
}

export type DraftRankEntry = DraftPlayerStats

export function draftRankings(playerIds: string[], events: AppEvent[]): DraftRankEntry[] {
	return playerIds
		.map((id) => draftStatsForPlayer(id, events))
		.sort(
			(entryA, entryB) =>
				Number(entryB.matchesPlayed > 0) - Number(entryA.matchesPlayed > 0) ||
				entryB.winrate - entryA.winrate ||
				entryB.wins - entryA.wins
		)
}

// ---------- Per-commander stats ----------

export interface PerCommanderStats {
	commanderScryfallId: string | null
	commanderName: string
	commanderColors: ManaColor[]
	gamesPlayed: number
	wins: number
	avgPlacement: number
}

export function perCommanderStats(playerId: string, events: AppEvent[]): PerCommanderStats[] {
	const relevant = events.filter(
		(event): event is CommanderEvent =>
			event.type === 'commander' &&
			event.status === 'closed' &&
			event.players.some((player) => player.playerId === playerId)
	)
	const map = new Map<string, PerCommanderStats>()
	for (const e of relevant) {
		const entry = e.players.find((player) => player.playerId === playerId)!
		const key = entry.commanderScryfallId ?? entry.commanderName
		if (!map.has(key)) {
			map.set(key, {
				commanderScryfallId: entry.commanderScryfallId,
				commanderName: entry.commanderName,
				commanderColors: entry.commanderColors,
				gamesPlayed: 0,
				wins: 0,
				avgPlacement: 0
			})
		}
		const stat = map.get(key)!
		stat.gamesPlayed++
		const idx = e.standings.indexOf(playerId)
		if (idx === 0) stat.wins++
		stat.avgPlacement += idx + 1
	}
	for (const stat of map.values()) {
		stat.avgPlacement = stat.avgPlacement / stat.gamesPlayed
	}
	return [...map.values()].sort((entryA, entryB) => entryB.gamesPlayed - entryA.gamesPlayed)
}

// ---------- Per-color-combo stats ----------

export interface PerColorComboStats {
	colors: ManaColor[]
	matchesPlayed: number
	wins: number
	draws: number
	losses: number
	winrate: number
}

export function perColorComboStats(playerId: string, events: AppEvent[]): PerColorComboStats[] {
	const relevant = events.filter(
		(event): event is DraftEvent =>
			event.type === 'draft' &&
			event.status === 'closed' &&
			event.players.some((player) => player.playerId === playerId)
	)
	const map = new Map<string, PerColorComboStats>()
	for (const e of relevant) {
		const playerEntry = e.players.find((player) => player.playerId === playerId)!
		const colors = [...playerEntry.colors].sort() as ManaColor[]
		const key = colors.join('')
		if (!map.has(key)) {
			map.set(key, { colors, matchesPlayed: 0, wins: 0, draws: 0, losses: 0, winrate: 0 })
		}
		const stat = map.get(key)!
		for (const m of e.matches) {
			if (m.player1Id !== playerId && m.player2Id !== playerId) continue
			stat.matchesPlayed++
			const myWins = m.player1Id === playerId ? m.p1Wins : m.p2Wins
			const oppWins = m.player1Id === playerId ? m.p2Wins : m.p1Wins
			if (myWins > oppWins) stat.wins++
			else if (myWins === oppWins) stat.draws++
			else stat.losses++
		}
	}
	for (const stat of map.values()) {
		stat.winrate =
			stat.matchesPlayed > 0 ? (stat.wins + 0.5 * stat.draws) / stat.matchesPlayed : 0
	}
	return [...map.values()].sort((entryA, entryB) => entryB.matchesPlayed - entryA.matchesPlayed)
}

// ---------- Per-set stats ----------

export interface PerSetStats {
	setCode: string
	setName: string
	matchesPlayed: number
	wins: number
	draws: number
	losses: number
	winrate: number
}

export function perSetStats(playerId: string, events: AppEvent[]): PerSetStats[] {
	const relevant = events.filter(
		(event): event is DraftEvent =>
			event.type === 'draft' &&
			event.status === 'closed' &&
			event.setCode != null &&
			event.players.some((player) => player.playerId === playerId)
	)
	const map = new Map<string, PerSetStats>()
	for (const e of relevant) {
		const key = e.setCode!
		if (!map.has(key)) {
			map.set(key, {
				setCode: e.setCode!,
				setName: e.setName ?? e.setCode!,
				matchesPlayed: 0,
				wins: 0,
				draws: 0,
				losses: 0,
				winrate: 0
			})
		}
		const stat = map.get(key)!
		for (const m of e.matches) {
			if (m.player1Id !== playerId && m.player2Id !== playerId) continue
			stat.matchesPlayed++
			const myWins = m.player1Id === playerId ? m.p1Wins : m.p2Wins
			const oppWins = m.player1Id === playerId ? m.p2Wins : m.p1Wins
			if (myWins > oppWins) stat.wins++
			else if (myWins === oppWins) stat.draws++
			else stat.losses++
		}
	}
	for (const stat of map.values()) {
		stat.winrate =
			stat.matchesPlayed > 0 ? (stat.wins + 0.5 * stat.draws) / stat.matchesPlayed : 0
	}
	return [...map.values()].sort((entryA, entryB) => entryB.matchesPlayed - entryA.matchesPlayed)
}
