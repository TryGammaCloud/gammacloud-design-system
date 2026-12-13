<script setup lang="ts">
import { type Component, computed } from "vue"
import { ChevronDownVector, DropdownVector, X } from "../../icons"
import { handlePressableMouseEnter } from "../../lib/helpers"
import type { ControlSize, Variants } from "../../types"
import { Button } from "../Button"
import { LoadingIndicator } from "../Indicator"
import s from "./SelectControl.module.css"

/**
 * Port of Apps SDK UI's `<SelectControl>`: the button-like trigger of selects and pickers. It opens on
 * pointer down and on Arrow keys or Space (not Enter, which may submit a form) and emits `interact`.
 * Listening to `clear` shows a clear button when `selected`.
 */
const props = withDefaults(
  defineProps<{
    variant?: Variants<"soft" | "outline" | "ghost">
    pill?: boolean
    block?: boolean
    opticallyAlign?: "start" | "end"
    disabled?: boolean
    invalid?: boolean
    selected?: boolean
    clearable?: boolean
    size?: ControlSize
    loading?: boolean
    dropdownIconType?: "chevronDown" | "dropdown" | "none"
    startIcon?: Component
  }>(),
  {
    variant: "outline",
    pill: true,
    block: false,
    opticallyAlign: undefined,
    disabled: false,
    invalid: false,
    selected: false,
    clearable: false,
    size: "md",
    loading: false,
    dropdownIconType: "dropdown",
    startIcon: undefined,
  },
)
const emit = defineEmits<{ (event: "interact", source: PointerEvent | KeyboardEvent): void; (event: "clear"): void }>()

const showClear = computed(() => props.clearable && props.selected && !props.loading && !props.disabled)
const hasDropdownIcon = computed(() => props.dropdownIconType !== "none" && !props.loading)
const interactive = computed(() => !props.loading && !props.disabled)

const onKeyDown = (event: KeyboardEvent) => {
  if (!interactive.value) return
  if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === " ") {
    event.stopPropagation()
    event.preventDefault()
    emit("interact", event)
  }
}
const onPointerDown = (event: PointerEvent) => {
  if (!interactive.value || event.button === 2) return
  // Keep focus off the control so that it moves into the menu.
  event.stopPropagation()
  event.preventDefault()
  emit("interact", event)
}
const onClear = (event: MouseEvent) => {
  event.stopPropagation()
  event.preventDefault()
  emit("clear")
}
</script>

<template>
  <span
    :class="s.SelectControl"
    role="button"
    :tabindex="disabled ? -1 : 0"
    :data-variant="variant"
    :data-block="block ? '' : undefined"
    :data-pill="pill ? '' : undefined"
    :data-size="size"
    :data-optically-align="opticallyAlign"
    :aria-busy="loading ? 'true' : undefined"
    :data-selected="selected"
    :data-loading="loading ? '' : undefined"
    :data-invalid="invalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :aria-disabled="disabled"
    @pointerenter="handlePressableMouseEnter"
    @pointerdown="onPointerDown"
    @keydown="onKeyDown"
  >
    <component :is="startIcon" v-if="startIcon" :class="s.StartIcon" />
    <span :class="s.TriggerText"><slot /></span>
    <div v-if="showClear || loading || hasDropdownIcon" :class="s.IndicatorWrapper">
      <Button
        v-if="showClear"
        aria-label="Clear current value"
        :class="s.Clear"
        color="secondary"
        :variant="hasDropdownIcon ? 'ghost' : 'solid'"
        size="3xs"
        uniform
        :pill="pill"
        :data-only-child="!hasDropdownIcon ? '' : undefined"
        @pointerdown.stop
        @click="onClear"
      >
        <X />
      </Button>
      <LoadingIndicator v-if="loading" :class="s.LoadingIndicator" />
      <ChevronDownVector v-if="hasDropdownIcon && dropdownIconType === 'chevronDown'" :class="[s.DropdownIcon, s.DropdownIconChevron]" />
      <DropdownVector v-else-if="hasDropdownIcon" :class="s.DropdownIcon" />
    </div>
  </span>
</template>
