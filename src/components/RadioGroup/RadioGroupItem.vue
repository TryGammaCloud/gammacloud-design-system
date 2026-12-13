<script setup lang="ts">
import { RadioGroupIndicator, RadioGroupItem } from "reka-ui"
import { computed, inject, useId } from "vue"
import { radioGroupKey } from "./context"
import s from "./RadioGroup.module.css"

/** One option of a `<RadioGroup>`: the radio and its label (default slot). */
const props = withDefaults(defineProps<{ value: string; disabled?: boolean; required?: boolean; block?: boolean }>(), {
  disabled: false,
  required: false,
  block: false,
})
const group = inject(radioGroupKey, null)
const disabled = computed(() => !!group?.disabled || props.disabled)
const id = `${props.value}-${useId()}`
const onMouseDown = (event: MouseEvent) => {
  if (!event.defaultPrevented && event.detail > 1) event.preventDefault()
}
</script>

<template>
  <!-- The flex wrapper keeps the inline-flex label from adding clickable whitespace. -->
  <div class="flex">
    <label :for="id" :class="s.RadioLabel" :data-disabled="disabled ? '' : undefined" :data-block="block ? '' : undefined" @mousedown="onMouseDown">
      <div :class="s.RadioIndicatorWrapper">
        <RadioGroupItem :id="id" :value="value" :disabled="disabled" :required="required" :class="s.RadioItem">
          <RadioGroupIndicator :class="s.RadioIndicator" />
        </RadioGroupItem>
      </div>
      <slot />
    </label>
  </div>
</template>
