<script setup lang="ts">
import s from "./Tooltip.module.css"

/** Accessible, underlined trigger for a tooltip on text that has no visual hint of its own. */
withDefaults(defineProps<{ focusable?: boolean }>(), { focusable: true })
</script>

<template>
  <span :class="s.TriggerDecorator" :tabindex="focusable ? 0 : undefined"><slot /></span>
</template>
