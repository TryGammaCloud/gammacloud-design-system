<script setup lang="ts">
import { computed } from "vue"
import { highlight } from "./highlight"
import s from "./CodeBlock.module.css"

/** Highlighted code of a `<CodeBlockBase>`. */
const props = defineProps<{ code: string; language?: string }>()
const Tokens = () => highlight(props.code, props.language)
const languageClass = computed(() => (props.language ? `language-${props.language}` : undefined))
</script>

<template>
  <pre :class="[s.SyntaxHighlighter, languageClass]"><code :class="languageClass"><Tokens /></code></pre>
</template>
