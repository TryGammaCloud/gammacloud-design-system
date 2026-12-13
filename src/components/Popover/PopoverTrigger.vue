<script setup lang="ts">
import { PopoverTrigger } from "reka-ui"
import { usePopoverContext } from "./context"

/** Trigger of a `<Popover>`: its default slot is rendered as-is (as-child). */
const { showOnHover, setOpen, onTriggerEnter, onTriggerLeave } = usePopoverContext()
const onPointerEnter = (event: PointerEvent) => event.pointerType !== "touch" && onTriggerEnter()
const onPointerLeave = (event: PointerEvent) => event.pointerType !== "touch" && onTriggerLeave()
</script>

<template>
  <PopoverTrigger
    as-child
    v-on="
      showOnHover
        ? { pointerenter: onPointerEnter, pointerleave: onPointerLeave, focus: () => setOpen(true) }
        : {}
    "
  >
    <slot />
  </PopoverTrigger>
</template>
