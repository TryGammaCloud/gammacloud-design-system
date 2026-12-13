<script setup lang="ts">
import { DropdownMenuCheckboxItem, DropdownMenuItemIndicator } from "reka-ui"
import { Check } from "../../icons"
import s from "./Menu.module.css"

/** Checkbox item of a `<Menu>`; `v-model` holds the state. */
withDefaults(defineProps<{ disabled?: boolean; indicatorPosition?: "start" | "end"; indicatorVariant?: "solid" | "ghost" }>(), {
  disabled: false,
  indicatorPosition: "end",
  indicatorVariant: "solid",
})
const checked = defineModel<boolean>({ default: false })
const emit = defineEmits<{ (event: "select", value: Event): void }>()
</script>

<template>
  <DropdownMenuCheckboxItem
    v-model="checked"
    :disabled="disabled"
    :class="[s.MenuItem, s.CheckboxItem]"
    :data-indicator-position="indicatorPosition"
    :data-indicator-variant="indicatorVariant"
    @select="emit('select', $event)"
  >
    <div :class="s.PressableInner">
      <div :class="s.CheckboxIndicator">
        <DropdownMenuItemIndicator>
          <Check v-if="indicatorVariant === 'ghost'" class="size-4" />
          <div v-else :class="s.CheckboxCircle"><Check class="size-4" /></div>
        </DropdownMenuItemIndicator>
      </div>
      <slot />
    </div>
  </DropdownMenuCheckboxItem>
</template>
