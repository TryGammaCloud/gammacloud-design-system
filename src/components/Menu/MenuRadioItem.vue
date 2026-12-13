<script setup lang="ts">
import { DropdownMenuItemIndicator, DropdownMenuRadioItem } from "reka-ui"
import s from "./Menu.module.css"

defineProps<{ value: string; disabled?: boolean }>()
const emit = defineEmits<{ (event: "select", value: Event): void }>()
</script>

<template>
  <DropdownMenuRadioItem :value="value" :disabled="disabled" :class="[s.MenuItem, s.RadioItem]" @select="emit('select', $event)">
    <div :class="s.PressableInner">
      <div :class="s.RadioIndicator"><DropdownMenuItemIndicator :class="s.RadioIndicatorActive" /></div>
      <slot />
    </div>
  </DropdownMenuRadioItem>
</template>
