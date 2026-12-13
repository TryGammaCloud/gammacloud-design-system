<script setup lang="ts">
import clsx from "clsx"
import { CheckboxIndicator, CheckboxRoot } from "reka-ui"
import { useId } from "vue"
import s from "./Checkbox.module.css"

/** Port of Apps SDK UI's `<Checkbox>` (Reka UI instead of Radix). `v-model` holds `true`, `false` or `"indeterminate"`. */
const props = withDefaults(
  defineProps<{
    id?: string
    defaultChecked?: boolean | "indeterminate"
    label?: string
    disabled?: boolean
    required?: boolean
    name?: string
    value?: string
    orientation?: "left" | "right"
  }>(),
  { id: undefined, defaultChecked: undefined, label: undefined, disabled: false, required: false, name: undefined, value: undefined, orientation: "left" },
)
const checked = defineModel<boolean | "indeterminate">()
const generated = useId()
const onLabelMouseDown = (event: MouseEvent) => {
  if (!event.defaultPrevented && event.detail > 1) event.preventDefault()
}
</script>

<template>
  <div
    :data-disabled="disabled ? '' : undefined"
    :data-has-label="label || $slots.default ? '' : undefined"
    :data-orientation="orientation"
    :class="clsx(s.Container)"
  >
    <CheckboxRoot
      :id="props.id ?? generated"
      v-model="checked"
      :default-value="defaultChecked"
      :class="s.Checkbox"
      :disabled="disabled"
      :required="required"
      :name="name"
      :value="value"
    >
      <CheckboxIndicator :class="s.CheckMark" />
    </CheckboxRoot>
    <label v-if="label || $slots.default" :for="props.id ?? generated" :class="s.Label" @mousedown="onLabelMouseDown"><slot>{{ label }}</slot></label>
  </div>
</template>
