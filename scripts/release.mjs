// Prepares a release: `pnpm release <version>` (for example 0.2.0) sets the version of package.json and
// commits it. Pushing to main starts the Release workflow, which tags v<version>, builds the package and
// attaches it to a GitHub release.
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const version = process.argv[2]
if (!version || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/.test(version)) {
  console.error("Usage: pnpm release <major.minor.patch>")
  process.exit(1)
}
if (execFileSync("git", ["status", "--porcelain"]).toString().trim()) {
  console.error("The working tree has uncommitted changes.")
  process.exit(1)
}
const pkg = JSON.parse(readFileSync("package.json", "utf8"))
pkg.version = version
writeFileSync("package.json", `${JSON.stringify(pkg, null, 2)}\n`)
execFileSync("git", ["commit", "-m", `chore: release v${version}`, "package.json"], { stdio: "inherit" })
console.log(`Version ${version} committed. Push to main to release it.`)
