<script setup lang="ts">
import { computed } from "vue"
import { useSimulatedProgress } from "../../hooks/useSimulatedProgress"
import { toCssVariables } from "../../lib/helpers"
import s from "./CircularProgress.module.css"

/** Circular progress: `progress` (0–100) when known, otherwise a simulated progress bounded by `maxDuration`. */
const props = withDefaults(
  defineProps<{
    maxDuration?: number
    done?: boolean
    progress?: number
    size?: number | string
    strokeWidth?: number
    trackActiveColor?: string
    trackColor?: string
  }>(),
  { maxDuration: 15000, done: false, progress: undefined, size: undefined, strokeWidth: undefined, trackActiveColor: undefined, trackColor: undefined },
)
const simulated = useSimulatedProgress(
  Date.now(),
  () => props.maxDuration,
  () => props.progress !== undefined || props.done,
)
const value = computed(() => props.progress ?? simulated.value)
const style = computed(() =>
  toCssVariables({
    "circular-progress-size": props.size,
    "circular-progress-stroke": props.strokeWidth ? Math.min(4, props.strokeWidth) : undefined,
    "circular-progress-track-active-color": props.trackActiveColor,
    "circular-progress-track-color": props.trackColor,
  }),
)
</script>

<template>
  <div :class="s.Container" :style="style" role="progressbar" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(value)">
    <svg viewBox="0 0 20 20" :class="s.Track" data-no-autosize><circle cx="10" cy="10" r="8" fill="none" /></svg>
    <svg viewBox="0 0 20 20" :class="s.TrackProgress" :style="{ strokeDashoffset: 50 - 50 * (value / 100) }" data-no-autosize>
      <circle cx="10" cy="10" r="8" fill="none" />
    </svg>
  </div>
</template>
