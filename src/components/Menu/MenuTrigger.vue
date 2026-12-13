<script setup lang="ts">
import { DropdownMenuTrigger } from "reka-ui"

/** Trigger of a `<Menu>`: its default slot is rendered as-is (as-child). */
defineProps<{ disabled?: boolean }>()
</script>

<template>
  <DropdownMenuTrigger as-child :disabled="disabled"><slot /></DropdownMenuTrigger>
</template>
