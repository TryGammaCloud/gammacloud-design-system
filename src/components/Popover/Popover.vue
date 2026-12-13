<script setup lang="ts">
import { PopoverRoot } from "reka-ui"
import { onBeforeUnmount, provide, toRef } from "vue"
import { popoverKey } from "./context"

/**
 * Port of Apps SDK UI's `<Popover>` (Reka UI, non-modal). `v-model:open` controls it; `showOnHover` opens it
 * on hover after `hoverOpenDelay` and closes it when the pointer leaves both the trigger and the content.
 */
const props = withDefaults(defineProps<{ showOnHover?: boolean; hoverOpenDelay?: number; hoverCloseDelay?: number }>(), {
  showOnHover: false,
  hoverOpenDelay: 150,
  hoverCloseDelay: 200,
})
const open = defineModel<boolean>("open", { default: false })
let openTimer: ReturnType<typeof setTimeout> | undefined
let closeTimer: ReturnType<typeof setTimeout> | undefined
const clearTimers = () => {
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
}
const setOpen = (next: boolean) => {
  clearTimers()
  if (open.value !== next) open.value = next
}
const enter = () => {
  clearTimeout(closeTimer)
  if (!open.value) openTimer = setTimeout(() => setOpen(true), props.hoverOpenDelay)
}
const leave = () => {
  clearTimeout(openTimer)
  closeTimer = setTimeout(() => setOpen(false), props.hoverCloseDelay)
}
onBeforeUnmount(clearTimers)

provide(popoverKey, {
  open,
  setOpen,
  showOnHover: toRef(props, "showOnHover"),
  onTriggerEnter: enter,
  onTriggerLeave: leave,
  onContentEnter: () => clearTimeout(closeTimer),
  onContentLeave: leave,
})
</script>

<template>
  <PopoverRoot :open="open" :modal="false" @update:open="setOpen">
    <slot :open="open" :close="() => setOpen(false)" />
  </PopoverRoot>
</template>
