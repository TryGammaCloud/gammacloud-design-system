<script setup lang="ts">
import { ref, watch } from "vue"
import s from "./ShimmerText.module.css"

/**
 * Port of Apps SDK UI's `<ShimmerText>` and `<ShimmerableText>`: text with a shimmer. With `shimmer`
 * given, the animation stops at the end of its current pass when it turns false.
 */
const props = withDefaults(defineProps<{ as?: "p" | "span" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "div"; shimmer?: boolean }>(), {
  as: "div",
  shimmer: undefined,
})
const paused = ref(props.shimmer === false)
watch(
  () => props.shimmer,
  (shimmer) => {
    if (shimmer) paused.value = false
  },
)
const onIteration = () => {
  if (props.shimmer === false) paused.value = true
}
</script>

<template>
  <component :is="as" :class="s.Shimmer" :data-idle="paused ? '' : undefined" @animationiteration="onIteration"><slot /></component>
</template>
