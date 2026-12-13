<script setup lang="ts">
import { DropdownMenuItem } from "reka-ui"
import s from "./Menu.module.css"

/** Interactive item of a `<Menu>` (`select` fires on click or Enter); `<MenuItemContent>` for read-only rows. */
defineProps<{ disabled?: boolean }>()
const emit = defineEmits<{ (event: "select", value: Event): void }>()
</script>

<template>
  <DropdownMenuItem :class="s.MenuItem" :disabled="disabled" @select="emit('select', $event)">
    <div :class="s.PressableInner"><slot /></div>
  </DropdownMenuItem>
</template>
