<script setup lang="ts">
import s from "./CodeBlock.module.css"

/** Frame of a code block; compose with `<CodeBlockCode>` and `<CodeBlockCopyButton>`. */
</script>

<template>
  <div :class="s.CodeBlock"><slot /></div>
</template>
