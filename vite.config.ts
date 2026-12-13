/// <reference types="vitest/config" />
import vue from "@vitejs/plugin-vue"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import pkg from "./package.json" with { type: "json" }

// Dependencies stay imports: the application installs and bundles them once.
const externals = ["vue", ...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

// One entry per public module, so applications only load the components they import.
export default defineConfig({
  plugins: [vue()],
  css: { modules: { generateScopedName: "gc-[name]-[local]-[hash:base64:5]" } },
  build: {
    outDir: "dist",
    emptyOutDir: false,
    cssCodeSplit: false,
    // Lightning CSS would rewrite light-dark() into variables that need its own runtime definitions.
    cssMinify: false,
    lib: {
      entry: {
        "index": src("index.ts"),
        "icons/index": src("icons/index.ts"),
        "lib/theme": src("lib/theme.ts"),
      },
      formats: ["es"],
    },
    rolldownOptions: {
      external: (id) => externals.some((name) => id === name || id.startsWith(`${name}/`)),
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        assetFileNames: (asset) => (asset.names?.[0]?.endsWith(".css") ? "components.css" : "assets/[name][extname]"),
      },
    },
  },
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.ts"],
  },
})
