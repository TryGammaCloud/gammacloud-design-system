<script setup lang="ts">
import clsx from "clsx"
import type { Element } from "hast"
import type { PluggableList } from "unified"
import { computed, defineComponent, h, onMounted, ref, type VNodeChild, watch } from "vue"
import { CodeBlock, CodeBlockBase, CodeBlockCode } from "../CodeBlock"
import { TextLink } from "../TextLink"
import s from "./Markdown.module.css"
import {
  defaultUrlTransform,
  getLoadedMathPlugins,
  loadMathPlugins,
  type MarkdownComponents,
  type MarkdownDirectiveRenderer,
  parseMarkdown,
  parseMarkdownPre,
  renderHast,
} from "./pipeline"

/**
 * Port of Apps SDK UI's `<Markdown>`: GitHub-flavored Markdown (unified, remark, rehype) rendered as Vue
 * nodes. Raw HTML is never interpreted, URLs go through `urlTransform`, code blocks use `<CodeBlock>`,
 * links `<TextLink>`. `includeMath` loads remark-math and rehype-katex when installed.
 */
const props = withDefaults(
  defineProps<{
    source: string
    directives?: MarkdownDirectiveRenderer[]
    includeMath?: boolean
    breakNewLines?: boolean
    components?: MarkdownComponents
    remarkPlugins?: PluggableList
    rehypePlugins?: PluggableList
    allowedElements?: string[]
    disallowedElements?: string[]
    urlTransform?: (url: string) => string
    skipHtml?: boolean
    copyableCodeBlocks?: boolean
  }>(),
  {
    directives: undefined,
    includeMath: false,
    breakNewLines: false,
    components: undefined,
    remarkPlugins: undefined,
    rehypePlugins: undefined,
    allowedElements: undefined,
    disallowedElements: undefined,
    urlTransform: defaultUrlTransform,
    skipHtml: false,
    copyableCodeBlocks: true,
  },
)

const nodeProp = { node: { type: Object as () => Element, default: undefined } }
const Pre = defineComponent({
  props: nodeProp,
  setup: (componentProps) => () => {
    const { code, language } = parseMarkdownPre(componentProps.node)
    return h(CodeBlock, { code, language })
  },
})
const NonCopyablePre = defineComponent({
  props: nodeProp,
  setup: (componentProps) => () => {
    const { code, language } = parseMarkdownPre(componentProps.node)
    return h(CodeBlockBase, null, { default: () => h(CodeBlockCode, { code, language }) })
  },
})
const InlineCode = defineComponent({
  props: nodeProp,
  setup: (_, { slots, attrs }) => () => h("code", { ...attrs, class: clsx(s.InlineCode, attrs.class as string) }, slots.default?.()),
})
const Anchor = defineComponent({
  props: nodeProp,
  setup: (_, { slots, attrs }) => () => h(TextLink, { ...attrs, as: "a" }, slots.default),
})

const mathReady = ref(!!getLoadedMathPlugins())
const ensureMath = () => {
  if (!props.includeMath || mathReady.value) return
  loadMathPlugins()
    .then(() => (mathReady.value = true))
    .catch(() => {})
}
onMounted(ensureMath)
watch(() => props.includeMath, ensureMath)

const components = computed<MarkdownComponents>(() => {
  const base: MarkdownComponents = {
    code: InlineCode,
    pre: props.copyableCodeBlocks ? Pre : NonCopyablePre,
    a: Anchor,
    ...props.components,
  }
  for (const directive of props.directives ?? []) {
    base[directive.directiveName] = defineComponent({
      props: { ...nodeProp, attrs: { type: String, default: undefined } },
      setup:
        (directiveProps, { slots }) =>
        () =>
          directive.render({ attrs: directiveProps.attrs, children: slots.default?.() as VNodeChild }),
    })
  }
  return base
})

const Content = () => {
  const math = props.includeMath && mathReady.value ? getLoadedMathPlugins() : null
  const tree = parseMarkdown(props.source, {
    breakNewLines: props.breakNewLines,
    remarkPlugins: [...(math?.remarkPlugins ?? []), ...(props.remarkPlugins ?? [])],
    rehypePlugins: [...(props.rehypePlugins ?? []), ...(math?.rehypePlugins ?? [])],
  })
  return renderHast(tree, {
    components: components.value,
    urlTransform: props.urlTransform,
    skipHtml: props.skipHtml,
    allowedElements: props.allowedElements,
    disallowedElements: props.disallowedElements,
  })
}
</script>

<template>
  <div :class="s.MarkdownContent"><Content /></div>
</template>
