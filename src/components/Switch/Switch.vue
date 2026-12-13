<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from "reka-ui"
import { useId } from "vue"
import s from "./Switch.module.css"

/** Port of Apps SDK UI's `<Switch>` (Reka UI instead of Radix). `v-model` holds the state. */
const props = withDefaults(
  defineProps<{
    id?: string
    defaultChecked?: boolean
    label?: string
    disabled?: boolean
    required?: boolean
    name?: string
    value?: string
    labelPosition?: "start" | "end"
  }>(),
  { id: undefined, defaultChecked: undefined, label: undefined, disabled: false, required: false, name: undefined, value: undefined, labelPosition: "end" },
)
const checked = defineModel<boolean>()
const generated = useId()
</script>

<template>
  <div
    :class="s.Container"
    :data-disabled="disabled ? '' : undefined"
    :data-has-label="label || $slots.default ? '' : undefined"
    :data-label-position="labelPosition"
  >
    <SwitchRoot
      :id="props.id ?? generated"
      v-model="checked"
      :default-value="defaultChecked"
      :class="s.Track"
      :disabled="disabled"
      :required="required"
      :name="name"
      :value="value"
    >
      <SwitchThumb :class="s.Thumb" />
    </SwitchRoot>
    <label v-if="label || $slots.default" :for="props.id ?? generated" :class="s.Label"><slot>{{ label }}</slot></label>
  </div>
</template>
