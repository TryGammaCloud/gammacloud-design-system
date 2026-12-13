<script setup lang="ts">
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from "reka-ui"
import { computed, onBeforeUnmount, ref, watch } from "vue"
import s from "./Tooltip.module.css"

/**
 * Port of Apps SDK UI's `<Tooltip>` (Reka UI). The default slot is the trigger (rendered as-is), the `content`
 * slot or prop the tooltip. `forceOpen` controls it from outside.
 */
const props = withDefaults(
  defineProps<{
    content?: string
    maxWidth?: number | "none"
    forceOpen?: boolean
    openDelay?: number
    interactive?: boolean
    compact?: boolean
    preventUnintentionalClickToClose?: boolean
    align?: "start" | "center" | "end"
    alignOffset?: number
    side?: "top" | "right" | "bottom" | "left"
    sideOffset?: number
    gutterSize?: "sm" | "md" | "lg"
    contentClass?: string
  }>(),
  {
    content: undefined,
    maxWidth: 300,
    forceOpen: undefined,
    openDelay: 150,
    interactive: false,
    compact: false,
    preventUnintentionalClickToClose: false,
    align: undefined,
    alignOffset: 0,
    side: undefined,
    sideOffset: 5,
    gutterSize: "md",
    contentClass: undefined,
  },
)
const visible = ref(false)
const guard = ref(false)
let guardTimer: ReturnType<typeof setTimeout> | undefined
const open = computed(() => props.forceOpen ?? visible.value)

const onOpenChange = (next: boolean) => {
  if (typeof props.forceOpen === "boolean") return
  visible.value = next
  if (props.preventUnintentionalClickToClose) guard.value = next
}
watch(guard, (value) => {
  if (guardTimer) clearTimeout(guardTimer)
  if (value) guardTimer = setTimeout(() => (guard.value = false), 400)
})
onBeforeUnmount(() => guardTimer && clearTimeout(guardTimer))

// Right after opening, a click on the trigger should not close the tooltip it just opened.
const maybePreventClose = (event: Event) => {
  if (props.preventUnintentionalClickToClose && guard.value) {
    event.preventDefault()
    event.stopPropagation()
  }
}
</script>

<template>
  <TooltipProvider>
    <TooltipRoot :open="open" :delay-duration="openDelay" :disable-hoverable-content="!interactive" @update:open="onOpenChange">
      <TooltipTrigger as-child @pointerdown.capture="maybePreventClose" @click.capture="maybePreventClose">
        <slot />
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          :class="[s.Tooltip, contentClass]"
          :data-compact="compact"
          :data-gutter-size="gutterSize"
          :align="align"
          :align-offset="alignOffset"
          :side="side"
          :side-offset="sideOffset"
          :collision-padding="15"
          hide-when-detached
          :style="{ maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }"
        >
          <slot name="content">{{ content }}</slot>
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>
