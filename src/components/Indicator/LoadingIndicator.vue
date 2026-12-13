<script setup lang="ts">
import { computed } from "vue"
import { toCssVariables } from "../../lib/helpers"
import s from "./LoadingIndicator.module.css"

/** Spinning ring that inherits the text colour. */
const props = defineProps<{ size?: number | string; strokeWidth?: number }>()
const style = computed(() => toCssVariables({ "indicator-size": props.size, "indicator-stroke": props.strokeWidth }))
</script>

<template>
  <div :class="s.LoadingIndicator" :style="style" />
</template>
