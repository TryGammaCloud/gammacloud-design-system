import type { Element, ElementContent, Root, RootContent } from "hast"
import { find, html } from "property-information"
import remarkBreaks from "remark-breaks"
import remarkDirective from "remark-directive"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { type PluggableList, unified } from "unified"
import { visit } from "unist-util-visit"
import { type Component, h, type VNode, type VNodeChild } from "vue"
import { createId } from "../../lib/ids"
import { decodeBase64, encodeBase64 } from "../../lib/safeBase64"

export type MarkdownComponent = Component
export type MarkdownComponents = Record<string, MarkdownComponent>

type DirectiveProps = { children?: string } & Partial<Record<string, unknown>>

/** What `<Markdown :directives>` needs from a directive. */
export type MarkdownDirectiveRenderer = {
  directiveName: string
  render: (props: { attrs?: string; children?: VNodeChild }) => VNodeChild
}

export interface MarkdownDirective<T extends DirectiveProps = DirectiveProps> extends MarkdownDirectiveRenderer {
  (props: T): string
}

/**
 * Creates a directive: calling it returns the Markdown to insert in a source string, and `<Markdown>`
 * renders it with `render` (attributes travel base64-encoded in the Markdown).
 */
export function createMarkdownDirective<T extends DirectiveProps>({
  render,
  name,
  mode,
}: {
  render: (props: Omit<T, "children"> & { children?: VNodeChild }) => VNodeChild
  name: string
  mode: "inline" | "block"
}): MarkdownDirective<T> {
  const prefix = `OaiMdDirective_${name}`
  const uniqueName = createId(prefix, prefix.length + 6)
  function directive(props: T) {
    const { children, ...attributes } = props
    const attrs = `attrs="${encodeBase64(attributes)}"`
    const leader = mode === "inline" ? " :" : "\n\n:::"
    return `${leader}${uniqueName}${children ? `[${children}]` : ""}{${attrs}}`
  }
  directive.directiveName = uniqueName
  directive.render = ({ children, attrs }: { children?: VNodeChild; attrs?: string }) =>
    render({ ...(attrs ? decodeBase64<Omit<T, "children">>(attrs) : ({} as Omit<T, "children">)), children })
  return directive
}

/** Turns remark directives into elements named after the directive. */
export function remarkDirectiveToElement() {
  return (tree: import("mdast").Root) => {
    visit(tree, (node) => {
      if (node.type !== "textDirective" && node.type !== "leafDirective" && node.type !== "containerDirective") return
      node.data = { hName: node.name, hProperties: node.attributes ?? {}, ...node.data }
    })
  }
}

const SAFE_PROTOCOL = /^(https?|ircs?|mailto|xmpp|tel|sms)$/i

/** Keeps relative URLs and safe protocols (http, https, mailto, tel, sms…), drops the rest. */
export const defaultUrlTransform = (url: string): string => {
  const colon = url.indexOf(":")
  const questionMark = url.indexOf("?")
  const numberSign = url.indexOf("#")
  const slash = url.indexOf("/")
  if (
    colon === -1 ||
    (slash !== -1 && colon > slash) ||
    (questionMark !== -1 && colon > questionMark) ||
    (numberSign !== -1 && colon > numberSign) ||
    SAFE_PROTOCOL.test(url.slice(0, colon))
  )
    return url
  return ""
}

const supportsLookbehind = (() => {
  try {
    new RegExp("(?<=a)b")
    return true
  } catch {
    return false
  }
})()

export type ParseOptions = {
  breakNewLines?: boolean
  remarkPlugins?: PluggableList
  rehypePlugins?: PluggableList
}

export const parseMarkdown = (source: string, options: ParseOptions = {}): Root => {
  const remarkPlugins: PluggableList = [remarkDirective, remarkDirectiveToElement]
  if (options.breakNewLines) remarkPlugins.push(remarkBreaks)
  // remark-gfm needs lookbehind support; a single tilde is not a strikethrough ("~$20-$30").
  if (supportsLookbehind) remarkPlugins.push([remarkGfm, { singleTilde: false }])
  const processor = unified()
    .use(remarkParse)
    .use([...remarkPlugins, ...(options.remarkPlugins ?? [])])
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(options.rehypePlugins ?? [])
  return processor.runSync(processor.parse(source)) as Root
}

const URL_PROPERTIES = new Set(["href", "src", "cite", "action", "poster", "formAction"])

const toAttributes = (element: Element, urlTransform: (url: string) => string) => {
  const attributes: Record<string, unknown> = {}
  for (const [property, value] of Object.entries(element.properties ?? {})) {
    if (value === undefined || value === null || value === false) continue
    const info = find(html, property)
    let resolved: unknown = Array.isArray(value) ? value.join(info.commaSeparated ? ", " : " ") : value
    if (URL_PROPERTIES.has(property) && typeof resolved === "string") resolved = urlTransform(resolved)
    attributes[info.attribute === "class" ? "class" : info.attribute] = resolved === true ? "" : resolved
  }
  return attributes
}

export type RenderOptions = {
  components: MarkdownComponents
  urlTransform: (url: string) => string
  skipHtml: boolean
  allowedElements?: string[]
  disallowedElements?: string[]
}

/** Renders a hast tree to Vue nodes; `components` replace elements by tag name (props + default slot). */
export const renderHast = (root: Root, options: RenderOptions): VNode[] => {
  const isAllowed = (tag: string) =>
    (!options.allowedElements || options.allowedElements.includes(tag)) &&
    !options.disallowedElements?.includes(tag)

  const renderChildren = (nodes: (RootContent | ElementContent)[], parent?: Element): VNodeChild[] =>
    nodes.flatMap((node, index) => renderNode(node, index, parent))

  const renderNode = (node: RootContent | ElementContent, index: number, parent?: Element): VNodeChild[] => {
    switch (node.type) {
      case "text":
        // Tables drop newlines between cells, like react-markdown.
        if (parent && /^(table|thead|tbody|tfoot|tr)$/.test(parent.tagName) && !node.value.trim()) return []
        return [node.value]
      case "raw":
        // Raw HTML is never interpreted: shown as text, except <br> (used in table cells).
        if (options.skipHtml) return []
        return /^<br\s*\/?>$/i.test(node.value.trim()) ? [h("br", { key: index })] : [node.value]
      case "element": {
        if (!isAllowed(node.tagName)) return []
        const attributes = { key: index, ...toAttributes(node, options.urlTransform) }
        const component = options.components[node.tagName]
        if (component) {
          const children = renderChildren(node.children, node)
          return [h(component, { ...attributes, node }, { default: () => children })]
        }
        return [h(node.tagName, attributes, renderChildren(node.children, node))]
      }
      default:
        return []
    }
  }

  return renderChildren(root.children) as VNode[]
}

/** Text and language of a `<pre><code class="language-x">` element. */
export const parseMarkdownPre = (node: Element | undefined) => {
  const code = node?.children.find((child): child is Element => child.type === "element" && child.tagName === "code")
  if (!code) return { code: "", language: "text" }
  const text = code.children.map((child) => ("value" in child ? child.value : "")).join("")
  const className = code.properties?.className
  const classes = Array.isArray(className) ? className.map(String) : typeof className === "string" ? [className] : []
  const language = classes.find((name) => name.startsWith("language-"))?.slice("language-".length) ?? "text"
  return { code: text.replace(/\n$/, ""), language }
}

type MathPlugins = { remarkPlugins: PluggableList; rehypePlugins: PluggableList }
let mathPlugins: MathPlugins | null = null
let mathLoad: Promise<MathPlugins> | null = null

/** Loads remark-math and rehype-katex (optional peer dependencies) once. */
export const loadMathPlugins = (): Promise<MathPlugins> => {
  if (mathPlugins) return Promise.resolve(mathPlugins)
  mathLoad ??= Promise.all([import("remark-math"), import("rehype-katex")])
    .then(([{ default: remarkMath }, { default: rehypeKatex }]) => {
      mathPlugins = { remarkPlugins: [[remarkMath, { singleDollarTextMath: false }]], rehypePlugins: [rehypeKatex] }
      return mathPlugins
    })
    .catch((error: unknown) => {
      mathLoad = null
      throw error
    })
  return mathLoad
}
export const getLoadedMathPlugins = () => mathPlugins
