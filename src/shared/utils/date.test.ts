import { describe, it, expect } from 'vitest'
import { todayIso } from './date'

describe('todayIso', () => {
	it('should format local year-month-day with zero padding', () => {
		expect(todayIso(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
		expect(todayIso(new Date(2026, 11, 31, 0, 5))).toBe('2026-12-31')
	})
})
