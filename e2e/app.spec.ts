import { test, expect, type Page } from '@playwright/test'

async function addPlayer(page: Page, name: string, isMe = false) {
	await page.getByRole('button', { name: 'Add', exact: true }).click()
	await page.getByPlaceholder('Player name').fill(name)
	if (isMe) await page.getByText('This is me').click()
	await page.getByRole('button', { name: 'Add Player', exact: true }).click()
}

test('commander event: create, assign standings, close, stats, edit, reload', async ({ page }) => {
	await page.goto('/')
	await expect(page).toHaveURL(/#\/home/)
	await expect(page.getByText('Add players to get started.')).toBeVisible()

	// players
	await page.getByRole('button', { name: 'Go to Players →' }).click()
	await addPlayer(page, 'Alice', true)
	await addPlayer(page, 'Bob')
	await addPlayer(page, 'Carol')
	await expect(page.getByText('Alice')).toBeVisible()

	// create commander event
	await page.getByRole('button', { name: 'Events' }).click()
	await page.getByRole('button', { name: 'Create event' }).click()
	for (const name of ['Alice', 'Bob', 'Carol']) {
		await page.getByText(name, { exact: true }).click()
	}
	await page.getByRole('button', { name: 'Next' }).click()
	const commanders = page.getByPlaceholder('Commander name…')
	await commanders.nth(0).fill('Atraxa, Praetors of Voices')
	await commanders.nth(1).fill('Edgar Markov')
	await commanders.nth(2).fill('Krenko, Mob Boss')
	await page.getByRole('button', { name: 'Create Event', exact: true }).click()

	// events list
	await expect(page).toHaveURL(/#\/events$/)
	await page.getByText('3 players', { exact: true }).click()
	await expect(page).toHaveURL(/#\/events\/.+/)

	// sprinkle keyboard reordering: move Carol to first and back
	const slots = page.getByRole('listitem')
	await expect(slots.nth(0)).toContainText('Alice')
	await page.getByRole('button', { name: 'Move Carol' }).focus()
	await page.keyboard.press('ArrowUp')
	await page.keyboard.press('ArrowUp')
	await expect(slots.nth(0)).toContainText('Carol')
	await page.keyboard.press('ArrowDown')
	await page.keyboard.press('ArrowDown')
	await expect(slots.nth(0)).toContainText('Alice')
	await expect(slots.nth(2)).toContainText('Carol')
	await page.getByRole('button', { name: 'Close Event' }).click()
	await expect(page.getByRole('button', { name: 'Reopen event' })).toBeVisible()

	// edit event date, then back
	await page.getByRole('button', { name: 'Edit event' }).click()
	await page.locator('input[type="date"]').fill('2026-02-14')
	await page.getByRole('button', { name: 'Next' }).click()
	await page.getByRole('button', { name: 'Save Changes' }).click()
	await expect(page.getByText('Feb 14, 2026')).toBeVisible()

	// home shows the win for me
	await page.getByRole('button', { name: 'Home' }).click()
	await expect(page.locator('[data-label="Wins"]')).toContainText('1')
	await expect(page.locator('[data-label="Games"]')).toContainText('1')

	// persistence across reload
	await page.reload()
	await page.getByRole('button', { name: 'Events' }).click()
	await expect(page.getByText('3 players', { exact: true })).toBeVisible()
})

test('draft event: colors, matches add/edit/delete, close, stats', async ({ page }) => {
	await page.goto('/')
	await page.getByRole('button', { name: 'Go to Players →' }).click()
	await addPlayer(page, 'Alice', true)
	await addPlayer(page, 'Bob')

	await page.getByRole('button', { name: 'Events' }).click()
	await page.getByRole('button', { name: 'Create event' }).click()
	await page.getByRole('button', { name: 'draft', exact: true }).first().click()
	await page.getByText('Alice', { exact: true }).click()
	await page.getByText('Bob', { exact: true }).click()
	await page.getByRole('button', { name: 'Next' }).click()

	await page.getByRole('button', { name: 'Chaos', exact: true }).click()
	await page.getByRole('button', { name: 'Best of 3' }).click()
	await page.getByRole('button', { name: 'U for Alice' }).click()
	await page.getByRole('button', { name: 'R for Alice' }).click()
	await page.getByRole('button', { name: 'Create Event', exact: true }).click()

	await page.getByText('Chaos Draft').click()

	// add match 2-1 using the score counters
	await page.getByRole('button', { name: '+ Add Match' }).click()
	await page.locator('select').nth(0).selectOption({ label: 'Alice' })
	await page.locator('select').nth(1).selectOption({ label: 'Bob' })
	await page.getByRole('button', { name: 'Increase Player 1' }).click()
	await page.getByRole('button', { name: 'Increase Player 1' }).click()
	await page.getByRole('button', { name: 'Increase Player 2' }).click()
	await expect(page.getByText('Invalid result for best of 3.')).toBeHidden()
	await page.getByRole('button', { name: 'Add Match', exact: true }).last().click()
	await expect(page.getByText('2–1')).toBeVisible()

	// edit it to 2-0
	await page.getByRole('button', { name: /^Edit match/ }).click()
	await page.getByRole('button', { name: 'Decrease Player 2' }).click()
	await page.getByRole('button', { name: 'Save Match' }).click()
	await expect(page.getByText('2–0')).toBeVisible()

	// delete it, add it back
	await page.getByRole('button', { name: /^Delete match/ }).click()
	await page.getByRole('button', { name: 'Delete', exact: true }).click()
	await expect(page.getByText('No matches yet.')).toBeVisible()
	await page.getByRole('button', { name: '+ Add Match' }).click()
	await page.locator('select').nth(0).selectOption({ label: 'Alice' })
	await page.locator('select').nth(1).selectOption({ label: 'Bob' })
	await page.getByRole('button', { name: 'Increase Player 1' }).click()
	await page.getByRole('button', { name: 'Increase Player 1' }).click()
	await page.getByRole('button', { name: 'Add Match', exact: true }).last().click()

	// close the event
	await page.getByRole('button', { name: 'Close Event' }).click()
	await expect(page.getByRole('button', { name: 'Reopen event' })).toBeVisible()

	// home draft stats for me
	await page.getByRole('button', { name: 'Home' }).click()
	await page.getByRole('button', { name: 'Draft', exact: true }).click()
	await expect(page.locator('[data-label="Wins"]')).toContainText('1')
	await expect(page.locator('[data-label="Win %"]')).toContainText('100%')
})

test('export backup downloads a valid JSON file', async ({ page }) => {
	await page.goto('/')
	await page.getByRole('button', { name: 'Go to Players →' }).click()
	await addPlayer(page, 'Alice', true)

	const downloadPromise = page.waitForEvent('download')
	await page.getByRole('button', { name: 'Export' }).click()
	const download = await downloadPromise
	expect(download.suggestedFilename()).toMatch(/^mtg-stats-\d{4}-\d{2}-\d{2}\.json$/)
	const stream = await download.createReadStream()
	const chunks: Buffer[] = []
	for await (const chunk of stream) chunks.push(chunk)
	const data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
	expect(data.version).toBe(1)
	expect(data.players).toHaveLength(1)
	expect(data.players[0].name).toBe('Alice')
})

test('app shell loads offline after the service worker installs', async ({ page, context }) => {
	await page.goto('/')
	await page.evaluate(() => navigator.serviceWorker.ready)
	await page.reload()
	await page.waitForFunction(() => !!navigator.serviceWorker.controller)
	await context.setOffline(true)
	await page.reload()
	await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
	await context.setOffline(false)
})
