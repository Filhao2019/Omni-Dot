// Release config and update-mode checks. Run: npm run test:release (no Electron window needed).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { manualHint } = require('../electron/updater.cjs')
const { expectedAssets, checkFolder } = require('./release-assets.cjs')

const pkg = require('../package.json')
const workflow = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'release.yml'), 'utf8')

test('update mode per platform and package', () => {
  const none = () => null, never = () => { throw new Error('not asked') }
  assert.equal(manualHint('win32', {}, never, never), null)
  assert.equal(manualHint('darwin', {}, never, () => true), null)
  assert.match(manualHint('darwin', {}, never, () => false), /\.dmg/)
  assert.equal(manualHint('linux', { APPIMAGE: '/x/OmniDot.AppImage' }, never, never), null)
  assert.match(manualHint('linux', {}, () => 'deb', never), /apt install/)
  assert.match(manualHint('linux', {}, () => 'rpm', never), /dnf install/)
  assert.match(manualHint('linux', {}, none, never), /releases page/)
})

test('build targets cover every platform and arch the release needs', () => {
  const b = pkg.build
  assert.deepEqual(b.mac.target, ['dmg', 'zip'])  // zip feeds the macOS updater
  assert.deepEqual(b.linux.target, ['AppImage', 'deb', 'rpm'])
  assert.equal(b.win.target, 'nsis')
  assert.equal(b.nsis.artifactName, '${productName}-Setup-${version}.${ext}')  // matches latest.yml since v1.0.5
  assert.ok(b.linux.maintainer, '.deb needs a maintainer')
  const png = fs.readFileSync(path.join(__dirname, '..', b.icon))
  assert.ok(png.readUInt32BE(16) >= 512 && png.readUInt32BE(20) >= 512, 'macOS icon needs at least 512x512')
  for (const args of ['--win --x64', '--mac --x64 --arm64', '--linux --x64', '--linux --arm64']) assert.ok(workflow.includes(args), `workflow builds ${args}`)
})

test('release folder check', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omnidot-release-'))
  try {
    assert.equal(expectedAssets('1.2.3').length, 16)  // Windows 3, macOS 5, Linux 8
    for (const f of expectedAssets('1.2.3')) fs.writeFileSync(path.join(dir, f), f.endsWith('.yml') ? 'version: 1.2.3\nfiles:\n  - url: OmniDot-Setup-1.2.3.exe\n' : '')
    assert.deepEqual(checkFolder(dir, '1.2.3'), [])
    fs.rmSync(path.join(dir, 'omnidot_1.2.3_arm64.deb'))
    fs.writeFileSync(path.join(dir, 'latest-mac.yml'), 'version: 1.2.2\nfiles:\n  - url: OmniDot-1.2.2-mac-x64.zip\n')
    assert.deepEqual(checkFolder(dir, '1.2.3'), ['missing omnidot_1.2.3_arm64.deb', 'latest-mac.yml is not for version 1.2.3', 'latest-mac.yml points to missing OmniDot-1.2.2-mac-x64.zip'])
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})
