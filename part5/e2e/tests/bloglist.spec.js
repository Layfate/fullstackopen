import { expect, test } from '@playwright/test'

const ada = { username: 'ada', name: 'Ada', password: 'study-session-a' }
const grace = { username: 'grace', name: 'Grace', password: 'study-session-b' }

const example = {
  title: 'A practical guide to tests',
  author: 'Grace',
  url: 'https://example.com/testing',
}

async function logIn(page, user, classic = false) {
  if (!classic) await page.getByRole('link', { name: 'Log in' }).click()
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Log in' }).click()
}

async function addBlog(page, blog, classic = false) {
  await page.getByRole(classic ? 'button' : 'link', { name: 'New blog' }).click()
  await page.getByLabel('Title').fill(blog.title)
  await page.getByLabel('Author').fill(blog.author)
  await page.getByLabel('URL').fill(blog.url)
  await page.getByRole('button', { name: 'Save blog' }).click()
}

async function seedBlog(request, blog = example, likes = 0) {
  const loginResponse = await request.post('/api/login', {
    data: { username: ada.username, password: ada.password },
  })
  expect(loginResponse.ok()).toBeTruthy()
  const { token } = await loginResponse.json()
  const response = await request.post('/api/blogs', {
    data: { ...blog, likes },
    headers: { Authorization: 'Bearer ' + token },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

test.beforeEach(async ({ request }) => {
  const reset = await request.post('/api/testing/reset')
  expect(reset.status()).toBe(204)
  for (const account of [ada, grace]) {
    const created = await request.post('/api/users', { data: account })
    expect(created.status()).toBe(201)
  }
})

test.describe('classic bloglist (5.17–5.23)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/classic')
  })

  test('starts with the login form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
    await expect(page.getByLabel('Username')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
  })

  test('logs in and restores the session after a refresh', async ({ page }) => {
    await logIn(page, ada, true)
    await expect(page.getByText('Signed in as Ada')).toBeVisible()
    await page.reload()
    await expect(page.getByText('Signed in as Ada')).toBeVisible()
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
  })

  test('shows an error when login fails', async ({ page }) => {
    await logIn(page, { ...ada, password: 'incorrect' }, true)
    await expect(page.getByRole('alert')).toContainText('Login failed')
  })

  test('adds a blog to the list', async ({ page }) => {
    await logIn(page, ada, true)
    await addBlog(page, example, true)
    await expect(page.getByRole('article').getByRole('heading')).toContainText(example.title)
  })

  test('likes a blog and keeps the creator visible', async ({ page, request }) => {
    await seedBlog(request)
    await page.reload()
    await logIn(page, grace, true)
    await page.getByRole('button', { name: 'View' }).click()
    await page.getByRole('button', { name: 'Like' }).click()
    await expect(page.getByText('1 like', { exact: true })).toBeVisible()
    await expect(page.getByText('Added by Ada')).toBeVisible()
  })

  test('lets the owner delete a blog', async ({ page, request }) => {
    await seedBlog(request)
    await page.reload()
    await logIn(page, ada, true)
    await page.getByRole('button', { name: 'View' }).click()
    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByRole('article')).toHaveCount(0)
  })

  test('only offers delete to the owner', async ({ page, request }) => {
    await seedBlog(request)
    await page.reload()
    await logIn(page, grace, true)
    await page.getByRole('button', { name: 'View' }).click()
    await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Log out' }).click()
    await logIn(page, ada, true)
    await page.getByRole('button', { name: 'View' }).click()
    await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible()
  })

  test('keeps the most liked blogs first and updates order after a like', async ({ page, request }) => {
    await seedBlog(request, { ...example, title: 'First' }, 0)
    await seedBlog(request, { ...example, title: 'Second' }, 4)
    await seedBlog(request, { ...example, title: 'Third' }, 2)
    await page.reload()
    await logIn(page, grace, true)
    const headings = page.getByRole('article').getByRole('heading')
    await expect(headings).toHaveText(['Second by Grace', 'Third by Grace', 'First by Grace'])

    const third = page.getByRole('article').filter({ hasText: 'Third' })
    await third.getByRole('button', { name: 'View' }).click()
    for (const likes of [3, 4, 5]) {
      await third.getByRole('button', { name: 'Like' }).click()
      await expect(third.getByText(likes + ' likes', { exact: true })).toBeVisible()
    }
    await expect(headings).toHaveText(['Third by Grace', 'Second by Grace', 'First by Grace'])
  })
})

test.describe('routed bloglist (5.28)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('successful login redirects to the blog list', async ({ page }) => {
    await logIn(page, ada)
    await expect(page).toHaveURL('/')
    await expect(page.getByText('Signed in as Ada')).toBeVisible()
  })

  test('failed login leaves the login form available', async ({ page }) => {
    await logIn(page, { ...ada, password: 'incorrect' })
    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('alert')).toContainText('Login failed')
  })

  test('adds a blog from the New blog route', async ({ page }) => {
    await logIn(page, ada)
    await addBlog(page, example)
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: example.title })).toBeVisible()
  })

  test('shows details publicly and allows a signed-in user to like them', async ({ page, request }) => {
    const blog = await seedBlog(request)
    await page.goto('/blogs/' + blog.id)
    await expect(page.getByRole('heading', { name: example.title })).toBeVisible()
    await expect(page.getByText('0 likes', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Like' })).toHaveCount(0)
    await logIn(page, grace)
    await page.getByRole('link', { name: example.title }).click()
    await page.getByRole('button', { name: 'Like' }).click()
    await expect(page.getByText('1 like', { exact: true })).toBeVisible()
  })

  test('owner deletion redirects to the blog list', async ({ page, request }) => {
    await seedBlog(request)
    await page.reload()
    await logIn(page, ada)
    await page.getByRole('link', { name: example.title }).click()
    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'Delete' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: example.title })).toHaveCount(0)
  })
})
