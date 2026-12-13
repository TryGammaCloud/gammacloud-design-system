<script setup lang="ts">
import { DropdownMenuPortal, DropdownMenuSubContent } from "reka-ui"
import { toCssVariables } from "../../lib/helpers"
import { TransitionGroup } from "../Transition"
import { useSubmenuContext } from "./context"
import s from "./Menu.module.css"

/** List of a `<MenuSub>`. */
withDefaults(
  defineProps<{ sideOffset?: number; alignOffset?: number; width?: number | "auto"; minWidth?: number | "auto"; maxHeight?: number }>(),
  { sideOffset: 4, alignOffset: -6, width: "auto", minWidth: "auto", maxHeight: undefined },
)
const { open } = useSubmenuContext()
</script>

<template>
  <DropdownMenuPortal force-mount>
    <TransitionGroup :class="s.Menu" as="div">
      <DropdownMenuSubContent
        v-if="open"
        key="submenu"
        force-mount
        :class="s.MenuList"
        :side-offset="sideOffset"
        :align-offset="alignOffset"
        avoid-collisions
        :collision-padding="{ bottom: 30, top: 30, left: 12, right: 12 }"
        :style="toCssVariables({ 'menu-width': width, 'menu-min-width': minWidth, 'menu-max-height': maxHeight })"
      >
        <slot />
      </DropdownMenuSubContent>
    </TransitionGroup>
  </DropdownMenuPortal>
</template>
