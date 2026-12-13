<script setup lang="ts" generic="T extends string">
import { DropdownMenuRadioGroup } from "reka-ui"

/** Radio group of a `<Menu>`; `v-model` holds the selected value. */
withDefaults(defineProps<{ indicatorPosition?: "start" | "end" }>(), { indicatorPosition: "end" })
const model = defineModel<T>({ required: true })
</script>

<template>
  <DropdownMenuRadioGroup :model-value="model" :data-indicator-position="indicatorPosition" @update:model-value="model = $event as T">
    <slot />
  </DropdownMenuRadioGroup>
</template>
