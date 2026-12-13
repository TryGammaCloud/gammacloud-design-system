<script setup lang="ts">
import { DropdownMenuSub } from "reka-ui"
import { computed, provide } from "vue"
import { submenuKey } from "./context"

/** Submenu of a `<Menu>`: holds a `<MenuSubTrigger>` and a `<MenuSubContent>`. */
const props = withDefaults(defineProps<{ forceOpen?: boolean }>(), { forceOpen: undefined })
const emit = defineEmits<{ (event: "open" | "close"): void }>()
const state = defineModel<boolean>("open", { default: false })
const open = computed(() => props.forceOpen ?? state.value)
const setOpen = (next: boolean) => {
  state.value = next
  emit(next ? "open" : "close")
}
provide(submenuKey, { open, setOpen })
</script>

<template>
  <DropdownMenuSub :open="open" @update:open="setOpen"><slot /></DropdownMenuSub>
</template>
