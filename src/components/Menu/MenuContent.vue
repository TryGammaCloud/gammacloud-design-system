<script setup lang="ts">
import { DropdownMenuContent, DropdownMenuPortal } from "reka-ui"
import { toCssVariables } from "../../lib/helpers"
import { TransitionGroup } from "../Transition"
import { useMenuContext } from "./context"
import s from "./Menu.module.css"

/** List of a `<Menu>`, scaled in and out. */
withDefaults(
  defineProps<{
    side?: "top" | "right" | "bottom" | "left"
    sideOffset?: number
    align?: "start" | "center" | "end"
    alignOffset?: number
    width?: number | "auto"
    minWidth?: number | "auto"
    maxHeight?: number
  }>(),
  { side: undefined, sideOffset: 5, align: undefined, alignOffset: undefined, width: undefined, minWidth: undefined, maxHeight: undefined },
)
const { open } = useMenuContext()
</script>

<template>
  <DropdownMenuPortal force-mount>
    <TransitionGroup :class="s.Menu" :enter-duration="350" :exit-duration="200" as="div">
      <DropdownMenuContent
        v-if="open"
        key="dropdown"
        force-mount
        :class="s.MenuList"
        :side="side"
        :side-offset="sideOffset"
        :align="align"
        :align-offset="alignOffset ?? (align === 'center' ? 0 : -5)"
        avoid-collisions
        :collision-padding="{ bottom: 30, top: 30, left: 12, right: 12 }"
        :style="toCssVariables({ 'menu-width': width, 'menu-min-width': minWidth, 'menu-max-height': maxHeight })"
      >
        <slot />
      </DropdownMenuContent>
    </TransitionGroup>
  </DropdownMenuPortal>
</template>
