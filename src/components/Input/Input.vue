<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from "vue"
import type { ControlSize, Sizes, Variants } from "../../types"
import s from "./Input.module.css"

defineOptions({ inheritAttrs: false })

/**
 * Port of Apps SDK UI's `<Input>`. `v-model` holds the value; slots `start` and `end` are the adornments.
 * Other attributes (placeholder, autocomplete, aria-*…) go to the `<input>`.
 */
const props = withDefaults(
  defineProps<{
    id?: string
    name?: string
    type?: string
    variant?: Variants<"outline" | "soft">
    size?: ControlSize
    gutterSize?: Sizes<"2xs" | "xs" | "sm" | "md" | "lg" | "xl">
    disabled?: boolean
    readonly?: boolean
    invalid?: boolean
    autocomplete?: string
    /** Lets password managers fill the field; defaults to true for passwords, named fields or autocomplete. */
    allowAutofillExtensions?: boolean
    autoSelect?: boolean
    pill?: boolean
    opticallyAlign?: "start" | "end"
  }>(),
  {
    id: undefined,
    name: undefined,
    type: "text",
    variant: "outline",
    size: "md",
    gutterSize: undefined,
    disabled: false,
    readonly: false,
    invalid: false,
    autocomplete: undefined,
    allowAutofillExtensions: undefined,
    autoSelect: false,
    pill: false,
    opticallyAlign: undefined,
  },
)
const emit = defineEmits<{ (event: "focus" | "blur", value: FocusEvent): void; (event: "autofill"): void }>()
const model = defineModel<string | number>()
const input = ref<HTMLInputElement>()
const focused = ref(false)
const suffix = useId()
const allowAutofill = computed(
  () => props.allowAutofillExtensions ?? (props.type === "password" || !!props.name || (!!props.autocomplete && props.autocomplete !== "off")),
)
defineExpose({ input, focus: () => input.value?.focus(), select: () => input.value?.select() })

onMounted(() => props.autoSelect && input.value?.select())
watch(
  () => props.autoSelect,
  (autoSelect) => autoSelect && input.value?.select(),
)

// Clicks on the container and the adornments move the caret into the input.
const onMouseDown = (event: MouseEvent) => {
  const element = input.value
  if (!(event.target instanceof Element) || !element || element.contains(event.target)) return
  if (event.target.closest("button, [type='button'], [role='button'], [role='menuitem']")) return
  event.preventDefault()
  if (document.activeElement !== element) element.focus()
  const { left, top } = element.getBoundingClientRect()
  const isBefore = event.clientY < top || event.clientX < left
  if (event.detail === 1) {
    const position = isBefore ? 0 : element.value.length
    element.setSelectionRange(position, position)
  } else if (event.detail === 2) {
    const words = element.value.match(/\w+|[^\w\s]/g) || []
    const word = isBefore ? words.at(0) : words.at(-1)
    if (word) {
      const index = isBefore ? element.value.indexOf(word) : element.value.lastIndexOf(word)
      element.setSelectionRange(index, index + word.length)
    }
  } else {
    element.select()
  }
}
const onAnimationStart = (event: AnimationEvent) => {
  if (event.animationName === "native-autofill-in") emit("autofill")
}
</script>

<template>
  <div
    :class="[s.Container, $attrs.class]"
    :data-variant="variant"
    :data-size="size"
    :data-gutter-size="gutterSize"
    :data-focused="focused"
    :data-disabled="disabled ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-invalid="invalid ? '' : undefined"
    :data-pill="pill ? '' : undefined"
    :data-optically-align="opticallyAlign"
    :data-has-start-adornment="$slots.start ? '' : undefined"
    :data-has-end-adornment="$slots.end ? '' : undefined"
    @mousedown="onMouseDown"
  >
    <slot name="start" />
    <input
      v-bind="{ ...$attrs, class: undefined }"
      :id="id || (allowAutofill ? undefined : `search-ui-input-${suffix}`)"
      ref="input"
      v-model="model"
      :class="s.Input"
      :type="type"
      :name="name"
      :autocomplete="autocomplete"
      :readonly="readonly"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      :data-lpignore="allowAutofill ? undefined : true"
      :data-1p-ignore="allowAutofill ? undefined : true"
      @focus="(focused = true), emit('focus', $event)"
      @blur="(focused = false), emit('blur', $event)"
      @animationstart="onAnimationStart"
    />
    <slot name="end" />
  </div>
</template>
