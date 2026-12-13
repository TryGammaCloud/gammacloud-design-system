<script setup lang="ts">
import { PopoverContent, PopoverPortal } from "reka-ui"
import { onBeforeUnmount, onMounted } from "vue"
import { toCssVariables } from "../../lib/helpers"
import { TransitionGroup } from "../Transition"
import { usePopoverContext } from "./context"
import s from "./Popover.module.css"

/** Floating panel of a `<Popover>`, scaled in and out. */
const props = withDefaults(
  defineProps<{
    avoidCollisions?: boolean
    width?: number | "auto"
    minWidth?: number | "auto"
    maxWidth?: number
    side?: "top" | "right" | "bottom" | "left"
    sideOffset?: number
    align?: "start" | "center" | "end"
    alignOffset?: number
    translucent?: boolean
  }>(),
  {
    avoidCollisions: true,
    width: undefined,
    minWidth: undefined,
    maxWidth: undefined,
    side: undefined,
    sideOffset: 8,
    align: undefined,
    alignOffset: undefined,
    translucent: false,
  },
)
const { open, setOpen, showOnHover, onContentEnter, onContentLeave } = usePopoverContext()
// Escape closes the popover from anywhere (the content stops Reka's own listener).
const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && open.value && setOpen(false)
onMounted(() => document.addEventListener("keydown", onKeyDown))
onBeforeUnmount(() => document.removeEventListener("keydown", onKeyDown))
const prevent = (event: Event) => event.preventDefault()
</script>

<template>
  <PopoverPortal force-mount>
    <TransitionGroup :class="s.Transition" :enter-duration="600" :exit-duration="300" as="div">
      <PopoverContent
        v-if="open"
        key="popover"
        force-mount
        :class="s.Popover"
        :style="toCssVariables({ 'popover-width': width, 'popover-min-width': minWidth, 'popover-max-width': maxWidth })"
        :data-translucent="translucent ? 'true' : undefined"
        :side="side"
        :side-offset="sideOffset"
        :align="align"
        :align-offset="props.alignOffset ?? (align === 'center' ? 0 : -5)"
        :avoid-collisions="avoidCollisions"
        hide-when-detached
        :collision-padding="20"
        @open-auto-focus="showOnHover ? prevent($event) : undefined"
        @close-auto-focus="showOnHover ? prevent($event) : undefined"
        @escape-key-down="prevent"
        @pointerenter="showOnHover && onContentEnter()"
        @pointerleave="showOnHover && onContentLeave()"
      >
        <slot />
      </PopoverContent>
    </TransitionGroup>
  </PopoverPortal>
</template>
