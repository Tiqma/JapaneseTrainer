import { test, expect, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const progress = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('kotoba-learning-progress-v1')!))

test('switches language, handles IME, and resumes the same checked card without regrading', async ({ page }) => {
  await page.goto('/learn/hira-vowels')
  await expect(page.getByText('Vokalerna', { exact: true })).toBeVisible()
  await button(page, 'English').click()
  const input = page.getByRole('textbox', { name: 'Your answer' })
  await input.fill('a')
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await expect(page.getByRole('status')).toHaveCount(0)
  await input.press('Alt+2')
  await expect(page.locator('.answer-option')).toHaveCount(4)
  await page.keyboard.press('Alt+1')
  await expect(input).toHaveValue('a')
  await input.press('Enter')
  await expect(page.getByRole('status')).toContainText('Correct!')
  await page.reload()
  await button(page, 'Next card').click()
  for (const answer of ['i', 'u', 'e', 'wrong']) {
    await input.fill(answer)
    await input.press('Enter')
    await button(page, answer === 'wrong' ? 'Finish' : 'Next card').click()
  }
  await button(page, 'Retry mistakes (1)').click()
  await input.fill('o')
  await button(page, 'Check answer').click()
  await button(page, 'Finish').click()
  const state = await progress(page)
  expect(state.lessons['hira-vowels'].correct).toBe(4)
  expect(state.cards['hira-vowels-あ'].attempts).toBe(1)
  expect(state.cards['hira-vowels-お'].streak).toBe(0)
})

test('steers by touch controls and keyboard, counting only first tries', async ({ page }) => {
  await page.goto('/learn/n5-driving-game?lang=en')
  await button(page, 'Right').click()
  await button(page, 'Retry').click()
  for (const key of ['Up', 'Right', 'Up', 'Left', 'Right', 'Down']) {
    await page.keyboard.press('Arrow' + key)
    await button(page, key === 'Down' ? 'Finish' : 'Next').click()
  }
  await expect(page.getByText('5 / 6', { exact: false })).toBeVisible()
  expect((await progress(page)).lessons['n5-driving-game'].correct).toBe(5)
})

test('assembles a sentence from tiles and practises a personal word', async ({ page }) => {
  await page.goto('/learn/sentences?lang=en')
  for (const word of ['水', 'を', '飲みます']) await button(page, word).click()
  await button(page, 'Check answer').click()
  await expect(page.getByRole('status')).toContainText('Correct!')
  await page.goto('/dictionary?tab=mine')
  await page.getByLabel('Japanese', { exact: true }).fill('橋')
  await page.getByLabel('Meaning').fill('bridge')
  await button(page, 'Add word').click()
  await page.getByText('Practise my words', { exact: false }).click()
  await page.getByRole('textbox', { name: 'Your answer' }).fill('bridge')
  await button(page, 'Check answer').click()
  await expect(page.getByRole('status')).toContainText('Correct!')
})

test('completes a guided role play without AI, then receives mocked AI feedback', async ({ page }) => {
  await page.route('**/api/tutor', (route) =>
    route.fulfill({
      json:
        route.request().method() === 'GET'
          ? { provider: 'ollama', locked: false }
          : {
              reply: '何が好きですか。',
              translation: 'What do you like?',
              feedback: 'Good greeting.',
              reading: 'なにがすきですか。',
            },
    }),
  )
  await page.goto('/talk?lang=en')
  for (let i = 0; i < 3; i++) {
    await page.getByText('Show example').click()
    await button(page, 'Use this example').click()
    await button(page, 'Send').click()
    await button(page, i === 2 ? 'Finish' : 'Next').click()
  }
  await expect(page.getByText('Conversation complete')).toBeVisible()
  expect((await progress(page)).conversations).toBe(1)
  await page.getByRole('button', { name: /AI tutor/i }).click()
  await page.getByRole('textbox').fill('こんにちは')
  await button(page, 'Send').click()
  await expect(page.getByText('Good greeting.')).toBeVisible()
})
