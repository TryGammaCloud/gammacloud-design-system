<script setup lang="ts">
import s from "./EmptyMessage.module.css"

/** Port of Apps SDK UI's `<EmptyMessage>`; compose with EmptyMessageIcon, EmptyMessageTitle, EmptyMessageDescription, EmptyMessageActionRow. */
withDefaults(defineProps<{ fill?: "static" | "absolute" | "none" }>(), { fill: "static" })
</script>

<template>
  <div :class="s.EmptyMessage" :data-fill="fill"><slot /></div>
</template>
