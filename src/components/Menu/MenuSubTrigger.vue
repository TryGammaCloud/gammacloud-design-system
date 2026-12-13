<script setup lang="ts">
import { DropdownMenuSubTrigger } from "reka-ui"
import { ChevronRight } from "../../icons"
import { useMenuContext } from "./context"
import s from "./Menu.module.css"

/** Item that opens its submenu on hover, Enter or Arrow Right. */
defineProps<{ disabled?: boolean }>()
const { open } = useMenuContext()
// While the outer menu closes, pointer events must not reopen the submenu.
const preventAfterClose = (event: PointerEvent) => !open.value && event.preventDefault()
</script>

<template>
  <DropdownMenuSubTrigger
    :class="[s.MenuItem, s.SubMenuItem]"
    :disabled="disabled"
    @pointermove="preventAfterClose"
    @pointerleave="preventAfterClose"
  >
    <div :class="s.PressableInner">
      <slot />
      <ChevronRight width="16" height="16" :class="s.SubTriggerIcon" />
    </div>
  </DropdownMenuSubTrigger>
</template>
