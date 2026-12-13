<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from "vue"
import { toCssVariables } from "../../lib/helpers"
import type { ControlSize, Sizes, Variants } from "../../types"
import s from "./Textarea.module.css"

defineOptions({ inheritAttrs: false })

/** Port of Apps SDK UI's `<Textarea>`. `v-model` holds the value; `autoResize` grows it up to `maxRows`. */
const props = withDefaults(
  defineProps<{
    id?: string
    name?: string
    variant?: Variants<"outline" | "soft">
    size?: ControlSize
    gutterSize?: Sizes<"2xs" | "xs" | "sm" | "md" | "lg" | "xl">
    disabled?: boolean
    readonly?: boolean
    invalid?: boolean
    allowAutofillExtensions?: boolean
    autoSelect?: boolean
    rows?: number
    autoResize?: boolean
    maxRows?: number
  }>(),
  {
    id: undefined,
    name: undefined,
    variant: "outline",
    size: "md",
    gutterSize: undefined,
    disabled: false,
    readonly: false,
    invalid: false,
    allowAutofillExtensions: undefined,
    autoSelect: false,
    rows: 3,
    autoResize: false,
    maxRows: undefined,
  },
)
const emit = defineEmits<{ (event: "focus" | "blur", value: FocusEvent): void; (event: "autofill"): void }>()
const model = defineModel<string>()
const textarea = ref<HTMLTextAreaElement>()
const focused = ref(false)
const suffix = useId()
const allowAutofill = computed(() => props.allowAutofillExtensions ?? !!props.name)
const maxRows = computed(() => (props.autoResize ? Math.max(props.maxRows ?? 10, props.rows) : props.rows))
defineExpose({ textarea, focus: () => textarea.value?.focus() })

const autosize = () => {
  const element = textarea.value
  if (!props.autoResize || !element) return
  element.style.height = "0px"
  element.style.height = `${element.scrollHeight}px`
}
onMounted(() => {
  if (props.autoSelect) textarea.value?.select()
  autosize()
})
watch([model, () => props.rows], () => nextTick(autosize))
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
    :style="toCssVariables({ 'textarea-min-rows': `${rows}`, 'textarea-max-rows': `${maxRows}` })"
  >
    <textarea
      v-bind="{ ...$attrs, class: undefined }"
      :id="id || (allowAutofill ? undefined : `search-ui-input-${suffix}`)"
      ref="textarea"
      v-model="model"
      :class="s.Textarea"
      :name="name"
      :readonly="readonly"
      :disabled="disabled"
      :rows="rows"
      :aria-invalid="invalid || undefined"
      :data-lpignore="allowAutofill ? undefined : true"
      :data-1p-ignore="allowAutofill ? undefined : true"
      @input="autosize"
      @focus="(focused = true), emit('focus', $event)"
      @blur="(focused = false), emit('blur', $event)"
      @animationstart="onAnimationStart"
    />
  </div>
</template>
