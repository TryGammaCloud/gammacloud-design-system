<script setup lang="ts">
import { LoadingIndicator } from "../Indicator"
import { TransitionGroup } from "../Transition"
import { handlePressableMouseEnter } from "../../lib/helpers"
import s from "./Button.module.css"
import { ButtonInner } from "./ButtonInner"
import { type ButtonCommonProps, buttonDataAttributes } from "./shared"

/** Port of Apps SDK UI's `<Button>`. */
const props = withDefaults(
  defineProps<
    ButtonCommonProps & {
      type?: "button" | "submit" | "reset"
      /** Same width and height, based on `size`. */
      uniform?: boolean
      /** Selected styles, varying by `variant`. */
      selected?: boolean
      /** Loading indicator on top of the contents (makes the button inert). */
      loading?: boolean
      /** Non-interactive without visual change. Defaults to `loading`. */
      inert?: boolean
    }
  >(),
  { type: "button", uniform: false, selected: false, loading: false, inert: undefined, pill: true, disabled: false, block: false },
)
const emit = defineEmits<{ (event: "click", value: MouseEvent): void }>()

const isInert = () => props.disabled || (props.inert ?? props.loading)
const onClick = (event: MouseEvent) => {
  if (props.disabled) return
  emit("click", event)
}
</script>

<template>
  <button
    :type="type"
    :class="s.Button"
    v-bind="buttonDataAttributes(props)"
    :data-uniform="uniform ? '' : undefined"
    :data-loading="loading ? '' : undefined"
    :data-selected="selected ? '' : undefined"
    :disabled="isInert()"
    :aria-disabled="isInert()"
    :tabindex="isInert() ? -1 : undefined"
    @pointerenter="handlePressableMouseEnter"
    @click="onClick"
  >
    <TransitionGroup :class="s.ButtonLoader" :enter-duration="250" :exit-duration="150">
      <LoadingIndicator v-if="loading" key="loader" />
    </TransitionGroup>
    <ButtonInner :class="s.ButtonInner"><slot /></ButtonInner>
  </button>
</template>
