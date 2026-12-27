import { describe, it, expect } from 'vitest'
import type { AppEvent, CommanderEvent, DraftEvent, Match, ManaColor } from '@/shared/types'
import {
	commanderStatsForPlayer,
	commanderRankings,
	draftStatsForPlayer,
	draftRankings,
	perCommanderStats,
	perColorComboStats,
	perSetStats
} from './stats'

function commanderFixture(
	id: string,
	status: CommanderEvent['status'],
	standings: string[],
	playerIds: string[],
	colors: ManaColor[] = []
): CommanderEvent {
	return {
		id,
		type: 'commander',
		date: '2026-01-01',
		status,
		players: playerIds.map((playerId) => ({
			playerId,
			commanderScryfallId: `card-${playerId}`,
			commanderName: `Commander ${playerId}`,
			commanderColors: colors
		})),
		standings
	}
}

function draftFixture(
	id: string,
	status: DraftEvent['status'],
	playerIds: string[],
	matches: Match[],
	opts: Partial<Pick<DraftEvent, 'draftType' | 'setCode' | 'setName' | 'bestOf'>> = {},
	colors: Record<string, ManaColor[]> = {}
): DraftEvent {
	return {
		id,
		type: 'draft',
		date: '2026-01-02',
		status,
		draftType: opts.draftType ?? 'set',
		setCode: opts.setCode ?? null,
		setName: opts.setName ?? null,
		bestOf: opts.bestOf ?? 3,
		players: playerIds.map((playerId) => ({ playerId, colors: colors[playerId] ?? [] })),
		matches
	}
}

function match(id: string, p1: string, p2: string, p1Wins: number, p2Wins: number): Match {
	return { id, player1Id: p1, player2Id: p2, p1Wins, p2Wins }
}

describe('commander stats', () => {
	it('should count only closed events the player took part in', () => {
		const events: AppEvent[] = [
			commanderFixture('c1', 'closed', ['a', 'b', 'c'], ['a', 'b', 'c']),
			commanderFixture('c2', 'open', ['a', 'b'], ['a', 'b']),
			commanderFixture('c3', 'closed', ['b', 'c'], ['b', 'c'])
		]
		const stats = commanderStatsForPlayer('a', events)
		expect(stats).toEqual({ playerId: 'a', gamesPlayed: 1, wins: 1, avgPlacement: 1 })
	})

	it('should average placement across games', () => {
		const events: AppEvent[] = [
			commanderFixture('c1', 'closed', ['a', 'b', 'c'], ['a', 'b', 'c']),
			commanderFixture('c2', 'closed', ['b', 'a', 'c'], ['a', 'b', 'c']),
			commanderFixture('c3', 'closed', ['c', 'b', 'a'], ['a', 'b', 'c'])
		]
		const stats = commanderStatsForPlayer('a', events)
		expect(stats.gamesPlayed).toBe(3)
		expect(stats.wins).toBe(1)
		expect(stats.avgPlacement).toBeCloseTo(2)
	})

	it('should return zeroes for a player without closed games', () => {
		const events = [commanderFixture('c1', 'open', [], ['a', 'b'])]
		expect(commanderStatsForPlayer('a', events)).toEqual({
			playerId: 'a',
			gamesPlayed: 0,
			wins: 0,
			avgPlacement: 0
		})
	})

	it('should rank zero-game players last even when others have lost', () => {
		const events = [commanderFixture('c1', 'closed', ['a', 'b', 'c'], ['a', 'b', 'c'])]
		const ranking = commanderRankings(['a', 'b', 'c', 'newbie'], events)
		expect(ranking.map((entry) => entry.playerId)).toEqual(['a', 'b', 'c', 'newbie'])
		expect(ranking[0].wins).toBe(1)
	})

	it('should sort by wins then average placement', () => {
		const events: AppEvent[] = [
			// a wins, b 2nd
			commanderFixture('c1', 'closed', ['a', 'b', 'c'], ['a', 'b', 'c']),
			// b wins, a 2nd
			commanderFixture('c2', 'closed', ['b', 'a', 'c'], ['a', 'b', 'c']),
			// b wins again, a 3rd
			commanderFixture('c3', 'closed', ['b', 'c', 'a'], ['a', 'b', 'c'])
		]
		const ranking = commanderRankings(['a', 'b', 'c'], events)
		expect(ranking.map((entry) => entry.playerId)).toEqual(['b', 'a', 'c'])
		expect(ranking[0].avgPlacement).toBeCloseTo(4 / 3)
	})

	it('should group per commander by scryfall id and average placement', () => {
		const firstEvent = commanderFixture('c1', 'closed', ['a', 'b'], ['a', 'b'])
		const secondEvent = commanderFixture('c2', 'closed', ['b', 'a'], ['a', 'b'])
		const stats = perCommanderStats('a', [
			firstEvent,
			secondEvent,
			commanderFixture('c3', 'open', [], ['a', 'b'])
		])
		expect(stats).toHaveLength(1)
		expect(stats[0]).toMatchObject({
			commanderScryfallId: 'card-a',
			gamesPlayed: 2,
			wins: 1
		})
		expect(stats[0].avgPlacement).toBeCloseTo(1.5)
	})
})

describe('draft stats', () => {
	it('should count wins, draws and losses with draw as half a win', () => {
		const events = [
			draftFixture(
				'd1',
				'closed',
				['a', 'b'],
				[
					match('m1', 'a', 'b', 2, 1),
					match('m2', 'a', 'b', 1, 1),
					match('m3', 'b', 'a', 2, 0)
				],
				{ bestOf: 3 }
			)
		]
		const stats = draftStatsForPlayer('a', events)
		expect(stats.matchesPlayed).toBe(3)
		expect(stats.wins).toBe(1)
		expect(stats.draws).toBe(1)
		expect(stats.losses).toBe(1)
		expect(stats.winrate).toBeCloseTo(1.5 / 3)
	})

	it('should count matches from the perspective of player 2', () => {
		const events = [draftFixture('d1', 'closed', ['a', 'b'], [match('m1', 'a', 'b', 0, 1)])]
		expect(draftStatsForPlayer('b', events)).toMatchObject({
			matchesPlayed: 1,
			wins: 1,
			losses: 0,
			winrate: 1
		})
	})

	it('should ignore open events and matches not involving the player', () => {
		const events = [
			draftFixture('d1', 'open', ['a', 'b'], [match('m1', 'a', 'b', 1, 0)]),
			draftFixture('d2', 'closed', ['a', 'b', 'c'], [match('m2', 'b', 'c', 1, 0)]),
			draftFixture('d3', 'closed', ['a', 'b'], [match('m3', 'a', 'b', 1, 0)])
		]
		const stats = draftStatsForPlayer('a', events)
		expect(stats.matchesPlayed).toBe(1)
		expect(stats.wins).toBe(1)
	})

	it('should rank by winrate, then wins, with zero-match players last', () => {
		const events = [
			draftFixture(
				'd1',
				'closed',
				['a', 'b', 'c'],
				[match('m1', 'a', 'b', 2, 0), match('m2', 'b', 'c', 2, 0)]
			)
		]
		const ranking = draftRankings(['a', 'b', 'c', 'd'], events)
		expect(ranking.map((entry) => entry.playerId)).toEqual(['a', 'b', 'c', 'd'])
		expect(ranking[0].winrate).toBe(1)
		expect(ranking[1].winrate).toBeCloseTo(0.5)
		expect(ranking[2].winrate).toBe(0)
	})

	it('should group per color combination, normalizing order', () => {
		const events = [
			draftFixture(
				'd1',
				'closed',
				['a', 'b'],
				[match('m1', 'a', 'b', 1, 0)],
				{},
				{
					a: ['R', 'U']
				}
			),
			draftFixture(
				'd2',
				'closed',
				['a', 'b'],
				[match('m2', 'a', 'b', 0, 1)],
				{},
				{
					a: ['U', 'R']
				}
			)
		]
		const stats = perColorComboStats('a', events)
		expect(stats).toHaveLength(1)
		expect(stats[0].colors).toEqual(['R', 'U'])
		expect(stats[0].matchesPlayed).toBe(2)
		expect(stats[0].winrate).toBeCloseTo(0.5)
	})

	it('should group per set and skip events without a set', () => {
		const events = [
			draftFixture('d1', 'closed', ['a', 'b'], [match('m1', 'a', 'b', 2, 1)], {
				setCode: 'DSK',
				setName: 'Duskmourn'
			}),
			draftFixture('d2', 'closed', ['a', 'b'], [match('m2', 'a', 'b', 0, 2)], {
				setCode: 'DSK',
				setName: 'Duskmourn'
			}),
			draftFixture('d3', 'closed', ['a', 'b'], [match('m3', 'a', 'b', 1, 0)], {
				draftType: 'cube'
			})
		]
		const stats = perSetStats('a', events)
		expect(stats).toHaveLength(1)
		expect(stats[0]).toMatchObject({
			setCode: 'DSK',
			setName: 'Duskmourn',
			matchesPlayed: 2,
			wins: 1,
			losses: 1
		})
		expect(stats[0].winrate).toBeCloseTo(0.5)
	})
})
