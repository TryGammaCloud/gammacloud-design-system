<script setup lang="ts">
import { DropdownMenuRoot } from "reka-ui"
import { provide } from "vue"
import { menuKey } from "./context"

/** Port of Apps SDK UI's `<Menu>` (Reka UI dropdown menu). `v-model:open` is optional. */
withDefaults(defineProps<{ modal?: boolean }>(), { modal: false })
const emit = defineEmits<{ (event: "open" | "close"): void }>()
const open = defineModel<boolean>("open", { default: false })
const setOpen = (next: boolean) => {
  open.value = next
  emit(next ? "open" : "close")
}
provide(menuKey, { open, setOpen })
</script>

<template>
  <DropdownMenuRoot :open="open" :modal="modal" @update:open="setOpen"><slot /></DropdownMenuRoot>
</template>
