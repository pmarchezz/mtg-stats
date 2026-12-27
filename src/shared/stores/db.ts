import Dexie, { type Table } from 'dexie'
import type { Player, AppEvent } from '@/shared/types'

class MtgDatabase extends Dexie {
	players!: Table<Player, string>
	events!: Table<AppEvent, string>

	constructor() {
		super('mtg-stats')
		this.version(1).stores({
			players: 'id, isMe',
			events: 'id, type, date, status'
		})
	}
}

export const db = new MtgDatabase()
