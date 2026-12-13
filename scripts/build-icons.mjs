// Generates src/icons/index.ts from the SVG files of src/icons/svg (one Vue component per icon).
// Usage: node scripts/build-icons.mjs
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const dir = fileURLToPath(new URL("../src/icons/svg/", import.meta.url))
const target = fileURLToPath(new URL("../src/icons/index.ts", import.meta.url))

const lines = [
  "// GENERATED from src/icons/svg by `pnpm icons`: do not edit by hand.",
  'import { createIcon } from "./createIcon"',
  "",
]
const files = readdirSync(dir).filter((file) => file.endsWith(".svg")).sort()
for (const file of files) {
  const name = file.slice(0, -4)
  const source = readFileSync(dir + file, "utf8").trim()
  const match = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(source)
  if (!match) throw new Error(`Unexpected SVG markup in ${file}`)
  const attrs = Object.fromEntries(
    [...match[1].matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)]
      .filter(([, key]) => key !== "width" && key !== "height")
      .map(([, key, value]) => [key, value]),
  )
  lines.push(
    `export const ${name} = /* @__PURE__ */ createIcon(${JSON.stringify(name)}, ${JSON.stringify(attrs)}, ${JSON.stringify(match[2])})`,
  )
}
writeFileSync(target, lines.join("\n") + "\n")
console.log(`icons: ${files.length} components.`)
