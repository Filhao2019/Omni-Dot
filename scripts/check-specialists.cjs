// Run against a local OmniDot test server with Chrome and playwright-core.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const url = process.env.OMNIDOT_URL || 'http://127.0.0.1:5173'
const button = (p, name) => p.getByRole('button', { name, exact: true })
const dialog = p => p.getByRole('dialog')
const closed = p => dialog(p).waitFor({ state: 'hidden' })
const status = p => p.evaluate(() => window.omnidot.call('get_status'))
const raw = p => p.evaluate(() => localStorage.getItem('omnidot.bots'))
const heading = (p, name) => p.getByRole('heading', { name, exact: true }).first().waitFor()

async function navigate(p, name) {
  if (p.viewportSize().width === 375) await button(p, 'More').click()
  await p.getByRole('link', { name, exact: true }).click()
  await heading(p, name)
}
async function journey(p, context) {
  assert.equal((await status(p)).bots.length, 1)
  await button(p, 'Create bot').press('Enter')
  await p.getByLabel('Name', { exact: true }).fill('Scout')
  await p.getByLabel('What does it do?').fill('Review a draft')
  await button(dialog(p), 'Create bot').press('Enter')
  await p.locator('dialog form').waitFor({ state: 'detached' })
  const id = (await status(p)).bots[1].id
  await button(p, 'Edit').press('Enter')
  await p.getByLabel('Name', { exact: true }).fill('Editor')
  await button(dialog(p), 'Save changes').press('Enter')
  await closed(p)
  await navigate(p, 'Models')
  await p.getByLabel('Editor model').selectOption('GPT (latest)')
  await navigate(p, 'Agent team')
  await button(p, 'Pause').press('Enter')
  await button(p, 'Resume').waitFor()
  await p.reload()
  await heading(p, 'Editor')
  assert.match(await p.locator('article').innerText(), /Paused/)
  assert.match(await p.locator('article').innerText(), /GPT \(latest\)/)
  assert.deepEqual((await status(p)).bots[1], { id, name: 'Editor', job: 'Review a draft', status: 'paused', model: 'GPT (latest)' })
  const other = await context.newPage()
  await other.goto(url + '/#/team')
  await button(other, 'Edit').click()
  await other.getByLabel('Name', { exact: true }).fill('Stale edit')
  await button(p, 'Resume').click()
  await button(p, 'Pause').waitFor()
  const latest = await raw(p)
  await button(dialog(other), 'Save changes').click()
  assert.match(await other.getByRole('alert').innerText(), /changed|reload/i)
  assert.equal(await raw(other), latest)
  await other.close()
  await button(p, 'Delete').press('Enter')
  await dialog(p).waitFor()
  await p.keyboard.press('Escape')
  await closed(p)
  assert.equal(await raw(p), latest)
  assert.equal(await p.evaluate(() => document.activeElement.textContent.trim()), 'Delete')
  await button(p, 'Delete').press('Enter')
  await p.evaluate(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (k === 'omnidot.bots') throw new DOMException('Full', 'QuotaExceededError')
      set.call(this, k, v)
    }
    window.restoreWrites = () => { Storage.prototype.setItem = set }
  })
  await button(dialog(p), 'Delete bot').press('Enter')
  assert.match(await dialog(p).getByRole('alert').innerText(), /could not save/i)
  assert.equal(await raw(p), latest)
  assert.equal((await status(p)).bots[1].id, id)
  await p.evaluate(() => window.restoreWrites())
  await button(dialog(p), 'Delete bot').press('Enter')
  await closed(p)
  await p.waitForFunction(() => document.activeElement.id === 'create-bot', null, { timeout: 3000 })
  assert.equal(await raw(p), '[]')
  assert.equal((await status(p)).bots.length, 1)
}
async function skip(p) {
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Skip to content')
  await p.keyboard.press('Enter')
  assert.deepEqual(await p.evaluate(() => [location.hash, document.activeElement.id]), ['#/team', 'main'])
}
async function drawer(p) {
  await button(p, 'More').press('Enter')
  await dialog(p).waitFor()
  assert.ok(await dialog(p).evaluate(d => d.contains(document.activeElement)), 'Opening the drawer should move focus inside')
  for (let i = 0; i < 35; i++) {
    await p.keyboard.press('Tab')
    // Chrome can tab to its browser controls. No background page control should receive focus.
    assert.ok(await dialog(p).evaluate(d => document.activeElement === document.body || d.contains(document.activeElement)), 'Background control received focus')
  }
  await p.keyboard.press('Escape')
  await closed(p)
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'More')
}
async function damaged(p, value) {
  await p.evaluate(value => localStorage.setItem('omnidot.bots', value), value)
  await p.reload()
  await heading(p, 'Agent team')
  assert.match(await p.getByRole('alert').first().innerText(), /saved|storage/i)
  await button(p, 'Create bot').click()
  await p.getByLabel('Name', { exact: true }).fill('New')
  await p.getByLabel('What does it do?').fill('Test')
  await button(dialog(p), 'Create bot').click()
  await dialog(p).getByRole('alert').waitFor()
  assert.equal(await raw(p), value)
}
async function profileReads(p) {
  await p.evaluate(() => { location.hash = '/chat/omni' })
  const input = p.getByRole('textbox', { name: 'Message Omni' })
  await input.focus()
  await p.evaluate(() => {
    window.botReads = 0
    const get = Storage.prototype.getItem
    Storage.prototype.getItem = function (k) {
      if (k === 'omnidot.bots') window.botReads++
      return get.call(this, k)
    }
  })
  await input.pressSequentially('abcdefghijklmnopqrst', { delay: 10 })
  const reads = await p.evaluate(() => window.botReads)
  console.log('Profile reads during 20 chat keystrokes:', reads)
  assert.equal(reads, 0)
}
async function fullStorage(p) {
  await p.addInitScript(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key !== 'omnidot.onboarded') throw new DOMException('Full', 'QuotaExceededError')
      set.call(this, key, value)
    }
  })
  await p.reload()
  await heading(p, 'Agent team')
  await p.evaluate(() => { location.hash = '/settings' })
  await p.getByLabel('Name', { exact: true }).fill('Unsaved')
  await p.getByRole('alert').waitFor()
  assert.equal(await p.getByLabel('Name', { exact: true }).inputValue(), 'Omni')
}
async function welcomeWrite(p) {
  await p.evaluate(() => {
    location.hash = '/welcome'
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (k === 'omnidot.onboarded') throw new DOMException('Full', 'QuotaExceededError')
      set.call(this, k, v)
    }
  })
  await button(p, 'Skip for now').click()
  await p.getByRole('alert').waitFor()
  assert.equal(await p.evaluate(() => location.hash), '#/welcome')
}
async function invalidModels(p) {
  await p.evaluate(() => {
    localStorage.setItem('omnidot.omniModel', 'missing model')
    localStorage.setItem('omnidot.chatModel', 'missing model')
    location.hash = '/models'
  })
  await p.reload()
  const defaultModel = 'Claude Opus 5.5'
  assert.equal(await p.getByLabel('Omni model').inputValue(), defaultModel)
  assert.equal(await p.getByLabel('Default model').inputValue(), defaultModel)
  assert.equal((await status(p)).bots[0].model, defaultModel)
  assert.equal(await p.evaluate(() => localStorage.getItem('omnidot.omniModel')), 'missing model')
}
async function failedModel(p) {
  const desktop = p.viewportSize().width > 375
  await p.evaluate(desktop => {
    location.hash = desktop ? '/chat/omni' : '/models'
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (k === 'omnidot.chatModel') throw new DOMException('Full', 'QuotaExceededError')
      set.call(this, k, v)
    }
  }, desktop)
  if (desktop) {
    await button(p, 'Claude Opus 5.5').click()
    await p.getByRole('button', { name: /GPT \(latest\)/ }).click()
  } else await p.getByLabel('Default model').selectOption('GPT (latest)')
  await p.getByRole('alert').waitFor()
  assert.equal(await p.evaluate(() => localStorage.getItem('omnidot.chatModel')), null)
}
async function legacyModel(p) {
  await p.evaluate(async () => {
    await window.omnidot.call('create_bot', { name: 'Legacy', job: 'Review', size: 'light' })
    const bots = JSON.parse(localStorage.getItem('omnidot.bots'))
    bots[0].model = 'Archived model'
    localStorage.setItem('omnidot.bots', JSON.stringify(bots))
  })
  await p.reload()
  await navigate(p, 'Models')
  assert.equal(await p.getByLabel('Legacy model').inputValue(), 'Archived model')
  await navigate(p, 'Agent team')
  await button(p, 'Edit').click()
  assert.equal(await dialog(p).getByRole('combobox').inputValue(), 'Archived model')
  await button(dialog(p), 'Save changes').click()
  await closed(p)
  assert.equal((await status(p)).bots[1].model, 'Archived model')
}
async function overlappingEdit(p) {
  await button(p, 'Create bot').click()
  await p.getByLabel('Name', { exact: true }).fill('Review')
  await p.getByLabel('What does it do?').fill('Read')
  await button(dialog(p), 'Create bot').click()
  await p.locator('dialog form').waitFor({ state: 'detached' })
  await button(p, 'Edit').click()
  await p.getByLabel('Name', { exact: true }).fill('Reader')
  const id = (await status(p)).bots[1].id
  await p.evaluate(id => window.omnidot.call('set_bot_model', { bot_id: id, model: 'GPT (latest)' }), id)
  await button(dialog(p), 'Save changes').click()
  assert.equal((await status(p)).bots[1].model, 'GPT (latest)')
  await dialog(p).getByRole('alert').waitFor()
  assert.equal(await p.getByLabel('Name', { exact: true }).inputValue(), 'Reader')
}
async function concurrentCreates(p, context, withoutWebLocks = false) {
  const other = await context.newPage()
  await other.goto(url + '/#/team')
  await heading(other, 'Agent team')
  if (withoutWebLocks) {
    for (const page of [p, other]) await page.evaluate(() => Object.defineProperty(navigator, 'locks', { value: undefined }))
  }
  // Give both browser processes time to reach the write after reading the old list.
  const write = (tab, name) => tab.evaluate(async name => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'omnidot.bots') {
        const end = performance.now() + 150
        while (performance.now() < end) { /* simulate preemption before setItem */ }
      }
      set.call(this, key, value)
    }
    try {
      return (await window.omnidot.call('create_bot', { name, job: 'Read', size: 'light' })).id
    } catch (error) {
      if (/changed in another window/i.test(error.message)) return null
      throw error
    }
  }, name)
  const ids = await Promise.all([write(p, 'First'), write(other, 'Second')])
  assert.deepEqual(JSON.parse(await raw(p)).map(bot => bot.id).sort(), ids.filter(Boolean).sort())
}
async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const width of [1440, 375]) {
      const checks = { journey, skip, profileReads, fullStorage, welcomeWrite, invalidModels, failedModel, legacyModel, overlappingEdit, concurrentCreates, invalidJSON: p => damaged(p, '{'),
        invalidShape: p => damaged(p, '{"profiles":[]}'), invalidEntry: p => damaged(p, '[null]'),
        ...(width === 375 ? { drawer, concurrentWithoutWebLocks: (p, ctx) => concurrentCreates(p, ctx, true) } : {}),
        routes: p => p.evaluate(fs.readFileSync(require.resolve('./smoke-routes.js'), 'utf8')) }
      for (const [name, test] of Object.entries(checks)) {
        if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) continue
        const context = await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 900 } })
        try {
          const errors = []
          context.on('page', page => page.on('pageerror', error => errors.push(error.message)))
          await context.addInitScript(origin => {
            if (location.origin === origin) localStorage.setItem('omnidot.onboarded', '1')
          }, new URL(url).origin)
          const p = await context.newPage()
          p.setDefaultTimeout(3500)
          await p.goto(url + '/#/team', { waitUntil: 'domcontentloaded' })
          await heading(p, 'Agent team')
          await test(p, context)
          assert.deepEqual(errors, [])
          console.log(width, name, 'PASS')
        } catch (e) {
          console.error(width, name, e.message)
          process.exitCode = 1
        } finally { await context.close() }
      }
    }
  } finally { await browser.close() }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
