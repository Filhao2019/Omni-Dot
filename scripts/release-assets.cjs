// The files every OmniDot release must carry, and a check that a folder has all of them.
// CI runs `node scripts/release-assets.cjs <folder> <version>` before publishing, so a missing platform stops the release.
const fs = require('node:fs')
const path = require('node:path')

/** Names follow the artifactName patterns in package.json "build". */
function expectedAssets(v) {
  return [
    // Windows x64: NSIS installer + updater feed
    `OmniDot-Setup-${v}.exe`, `OmniDot-Setup-${v}.exe.blockmap`, 'latest.yml',
    // macOS Intel and Apple Silicon: .dmg to install, .zip for the updater, one feed for both
    `OmniDot-${v}-mac-x64.dmg`, `OmniDot-${v}-mac-arm64.dmg`, `OmniDot-${v}-mac-x64.zip`, `OmniDot-${v}-mac-arm64.zip`, 'latest-mac.yml',
    // Linux x64 and arm64: AppImage (self-updating), .deb, .rpm, one feed per arch
    `OmniDot-${v}-linux-x86_64.AppImage`, `OmniDot-${v}-linux-arm64.AppImage`,
    `omnidot_${v}_amd64.deb`, `omnidot_${v}_arm64.deb`,
    `omnidot-${v}.x86_64.rpm`, `omnidot-${v}.aarch64.rpm`,
    'latest-linux.yml', 'latest-linux-arm64.yml',
  ]
}

/** Problems with a release folder: missing files, and feeds that name another version or a file that is not there. */
function checkFolder(dir, v) {
  const have = new Set(fs.readdirSync(dir))
  const problems = expectedAssets(v).filter(f => !have.has(f)).map(f => `missing ${f}`)
  for (const feed of [...have].filter(f => /^latest.*\.yml$/.test(f))) {
    const text = fs.readFileSync(path.join(dir, feed), 'utf8')
    if (!new RegExp(`^version: ${v.replace(/\./g, '\\.')}$`, 'm').test(text)) problems.push(`${feed} is not for version ${v}`)
    for (const [, url] of text.matchAll(/^\s+- url: (.+)$/gm)) if (!have.has(url.trim())) problems.push(`${feed} points to missing ${url.trim()}`)
  }
  return problems
}

if (require.main === module) {
  const [dir, v] = process.argv.slice(2)
  if (!dir || !/^\d+\.\d+\.\d+$/.test(v ?? '')) { console.error('Usage: node scripts/release-assets.cjs <folder> <x.y.z>'); process.exit(2) }
  const problems = checkFolder(dir, v)
  if (problems.length) { console.error(`Release ${v} is incomplete:\n- ${problems.join('\n- ')}`); process.exit(1) }
  console.log(`Release ${v}: all ${expectedAssets(v).length} required files present, feeds match.`)
}

module.exports = { expectedAssets, checkFolder }
