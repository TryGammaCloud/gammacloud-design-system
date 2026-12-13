// Prepares a release, versioned by date (CalVer YEAR.MONTH.N, for example 2026.12.0, then 2026.12.1 in the
// same month and 2027.1.0 the next month). `pnpm release` sets the next version of package.json and commits
// it; pushing to main starts the Release workflow, which tags v<version>, builds the package and attaches it
// to a GitHub release. `pnpm release <version>` forces a given CalVer version.
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const CALVER = /^(\d{4})\.(\d{1,2})\.(\d+)$/

/** Next version of the month: N + 1 when the current version is already of this month, 0 otherwise. */
function nextVersion(current, now = new Date()) {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth() + 1
  const match = CALVER.exec(current)
  const n = match && Number(match[1]) === year && Number(match[2]) === month ? Number(match[3]) + 1 : 0
  return `${year}.${month}.${n}`
}

const pkg = JSON.parse(readFileSync("package.json", "utf8"))
const version = process.argv[2] ?? nextVersion(pkg.version)
const parts = CALVER.exec(version)
if (!parts || Number(parts[2]) < 1 || Number(parts[2]) > 12 || String(Number(parts[2])) !== parts[2]) {
  console.error("Usage: pnpm release [YEAR.MONTH.N], for example 2026.12.0 (month without a leading zero)")
  process.exit(1)
}
if (execFileSync("git", ["status", "--porcelain"]).toString().trim()) {
  console.error("The working tree has uncommitted changes.")
  process.exit(1)
}
pkg.version = version
writeFileSync("package.json", `${JSON.stringify(pkg, null, 2)}\n`)
execFileSync("git", ["commit", "-m", `chore: release v${version}`, "package.json"], { stdio: "inherit" })
console.log(`Version ${version} committed. Push to main to release it.`)
