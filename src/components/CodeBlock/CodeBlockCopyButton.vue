<script setup lang="ts">
import { CopyButton } from "../Button"
import s from "./CodeBlock.module.css"

defineProps<{ copyValue: string; disabled?: boolean; loading?: boolean }>()
</script>

<template>
  <div :class="s.CopyButtonContainer">
    <CopyButton :copy-value="copyValue" variant="ghost" color="secondary" :pill="false" size="md" uniform :loading="loading" :disabled="disabled" />
  </div>
</template>
