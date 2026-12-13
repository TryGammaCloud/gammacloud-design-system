import { type VNode, h } from "vue"
import { refractor } from "refractor/core"
import bash from "refractor/bash"
import c from "refractor/c"
import clike from "refractor/clike"
import css from "refractor/css"
import diff from "refractor/diff"
import docker from "refractor/docker"
import go from "refractor/go"
import java from "refractor/java"
import javascript from "refractor/javascript"
import json from "refractor/json"
import jsx from "refractor/jsx"
import kotlin from "refractor/kotlin"
import markdown from "refractor/markdown"
import markup from "refractor/markup"
import php from "refractor/php"
import python from "refractor/python"
import ruby from "refractor/ruby"
import rust from "refractor/rust"
import scss from "refractor/scss"
import sql from "refractor/sql"
import toml from "refractor/toml"
import tsx from "refractor/tsx"
import typescript from "refractor/typescript"
import yaml from "refractor/yaml"

// Same Prism languages as Apps SDK UI (react-syntax-highlighter), plus Rust.
for (const language of [markup, clike, c, css, scss, javascript, jsx, typescript, tsx, bash, json, python, sql, diff, markdown, yaml, toml, docker, java, go, php, ruby, kotlin, rust])
  refractor.register(language)
refractor.alias({ json: ["jsonc"], bash: ["sh", "shell", "console"], typescript: ["ts"], javascript: ["js"], python: ["py"], rust: ["rs"] })

type HastNode =
  | { type: "text"; value: string }
  | { type: "element"; tagName: string; properties?: { className?: string[] | string }; children: HastNode[] }

const toVNodes = (nodes: HastNode[]): (VNode | string)[] =>
  nodes.map((node) =>
    node.type === "text"
      ? node.value
      : h(node.tagName, { class: node.properties?.className }, toVNodes(node.children)),
  )

/** Prism tokens of `code` as VNodes (`<span class="token keyword">`…), plain text for an unknown language. */
export function highlight(code: string, language?: string): (VNode | string)[] {
  if (!language || !refractor.registered(language)) return [code]
  return toVNodes(refractor.highlight(code, language).children as HastNode[])
}
