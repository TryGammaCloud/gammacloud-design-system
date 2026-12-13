<script setup lang="ts" generic="T extends string">
import { RadioGroupRoot } from "reka-ui"
import { provide } from "vue"
import { radioGroupKey } from "./context"
import s from "./RadioGroup.module.css"

/** Port of Apps SDK UI's `<RadioGroup>` (Reka UI). `v-model` holds the selected value; items are `<RadioGroupItem>`. */
const props = withDefaults(
  defineProps<{ ariaLabel: string; defaultValue?: T; name?: string; direction?: "col" | "row"; disabled?: boolean; required?: boolean }>(),
  { defaultValue: undefined, name: undefined, direction: "row", disabled: false, required: false },
)
const model = defineModel<T>()
provide(radioGroupKey, {
  get disabled() {
    return props.disabled
  },
})
</script>

<template>
  <RadioGroupRoot
    v-model="model"
    :default-value="defaultValue"
    :name="name"
    :disabled="disabled"
    :required="required"
    :aria-label="ariaLabel"
    :class="s.RadioGroup"
    :data-direction="direction"
  >
    <slot />
  </RadioGroupRoot>
</template>
