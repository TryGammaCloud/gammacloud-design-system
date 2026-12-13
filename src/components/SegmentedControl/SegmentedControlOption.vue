<script setup lang="ts">
import { ToggleGroupItem } from "reka-ui"
import { handlePressableMouseEnter } from "../../lib/helpers"
import s from "./SegmentedControl.module.css"

/** One option of a `<SegmentedControl>`. */
defineProps<{ value: string; ariaLabel?: string; disabled?: boolean }>()
</script>

<template>
  <ToggleGroupItem :value="value" :aria-label="ariaLabel" :disabled="disabled" :class="s.SegmentedControlOption" @pointerenter="handlePressableMouseEnter">
    <span class="relative"><slot /></span>
  </ToggleGroupItem>
</template>
