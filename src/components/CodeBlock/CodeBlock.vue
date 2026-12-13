<script setup lang="ts">
import CodeBlockBase from "./CodeBlockBase.vue"
import CodeBlockCode from "./CodeBlockCode.vue"
import CodeBlockCopyButton from "./CodeBlockCopyButton.vue"

/** Port of Apps SDK UI's `<CodeBlock>`: syntax-highlighted code with a copy button. */
defineProps<{ code: string; language?: string }>()
</script>

<template>
  <CodeBlockBase>
    <CodeBlockCode :code="code" :language="language" />
    <CodeBlockCopyButton :copy-value="code" />
  </CodeBlockBase>
</template>
