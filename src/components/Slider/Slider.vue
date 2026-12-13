<script setup lang="ts">
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "reka-ui"
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue"
import { Reload } from "../../icons"
import { toCssVariables } from "../../lib/helpers"
import { Button } from "../Button"
import { Tooltip } from "../Tooltip"
import s from "./Slider.module.css"

export type SliderMark = { value: number; label: string }

/**
 * Port of Apps SDK UI's `<Slider>`: a Reka slider with an editable value (Arrow keys, Shift for ×10,
 * Home and End), an optional reset button and marks below the track. `v-model` holds the number.
 */
const props = withDefaults(
  defineProps<{
    min: number
    max: number
    step: number
    /** Value offered by the "reset to default" button. */
    resetValue?: number
    resetTooltip?: string
    /** Unit displayed after the value (ms, px). */
    unit?: string
    /** Unit displayed before the value ($). */
    prefixUnit?: string
    label?: string
    marks?: SliderMark[]
    trackColor?: string
    rangeColor?: string
    disabled?: boolean
  }>(),
  {
    resetValue: undefined,
    resetTooltip: "Reset to default",
    unit: undefined,
    prefixUnit: undefined,
    label: undefined,
    marks: () => [],
    trackColor: undefined,
    rangeColor: undefined,
    disabled: false,
  },
)
const model = defineModel<number>({ required: true })
const emit = defineEmits<{ (event: "focus" | "blur", value: FocusEvent): void }>()
defineSlots<{ label?(): unknown }>()

const id = useId()
const clamp = (value: number) => Math.min(Math.max(value, props.min), props.max)
const precision = computed(() => String(props.step).split(".")[1]?.length ?? 0)
const format = (value: number) => value.toFixed(precision.value)
const inputValue = ref(format(model.value))
const input = ref<HTMLInputElement>()
const thumb = ref<InstanceType<typeof SliderThumb>>()
const marksContainer = ref<HTMLDivElement>()
const measure = ref<HTMLDivElement>()
const pointerDown = ref(false)
const mounted = ref(false)
const isTabletAndUp = ref(true)
const sliderWidth = ref(0)
const previousPercent = ref(0)

const setValue = (value: number) => {
  if (value !== model.value) model.value = value
  inputValue.value = format(value)
}
const inputWidth = computed(() => Math.max(inputValue.value.length, 1) * (isTabletAndUp.value ? 7.8 : 9.5))
const percent = computed(() => (model.value - props.min) / (props.max - props.min))
const duration = computed(() =>
  !mounted.value || pointerDown.value ? 0 : Math.max(Math.abs(percent.value - previousPercent.value) * 300, 100),
)
watch(percent, (_, previous) => (previousPercent.value = previous))
const sortedMarks = computed(() => [...props.marks].sort((a, b) => a.value - b.value))

// Values out of range after a min or max change are clamped.
watch(
  () => [props.min, props.max],
  () => {
    const clamped = clamp(model.value)
    if (clamped !== model.value) setValue(clamped)
  },
  { immediate: true },
)
// The input keeps what is typed while focused, and shows the value otherwise.
watch(model, (value) => {
  if (input.value !== document.activeElement) inputValue.value = format(value)
})

let debounceTimer: ReturnType<typeof setTimeout> | undefined
const onInput = (event: Event) => {
  const raw = (event.target as HTMLInputElement).value.replace(/[^\d.]/, "").trim()
  let parsed = clamp(parseFloat(raw || "0"))
  if (props.step >= 1) parsed = Math.floor(parsed)
  inputValue.value = raw
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => (model.value = parsed), 250)
}
const onInputBlur = (event: FocusEvent) => {
  clearTimeout(debounceTimer)
  let parsed = parseFloat((event.target as HTMLInputElement).value.trim()) || 0
  parsed = props.step >= 1 ? Math.floor(parsed) : Number(parsed.toFixed(precision.value))
  setValue(clamp(parsed))
  emit("blur", event)
}
const onInputFocus = (event: FocusEvent) => {
  const target = event.target as HTMLInputElement
  target.setSelectionRange(0, target.value.length)
  emit("focus", event)
}
const onKeyDown = (event: KeyboardEvent) => {
  const multiplier = event.shiftKey ? 10 : 1
  const next: Record<string, () => number> = {
    Home: () => props.min,
    End: () => props.max,
    ArrowUp: () => clamp(model.value + props.step * multiplier),
    ArrowDown: () => clamp(model.value - props.step * multiplier),
  }
  const compute = next[event.key]
  if (compute) {
    event.preventDefault()
    setValue(compute())
  }
  if (event.key === "Enter" || event.key === "Escape") {
    event.preventDefault()
    ;(event.currentTarget as HTMLInputElement).blur()
  }
}

// Marks: positioned like Reka positions the thumb, wrapped then hidden when they collide.
const MINIMUM_MARK_SPACING_PX = 16
const positionMarks = () => {
  const container = marksContainer.value
  const thumbElement = (thumb.value as { $el?: HTMLElement } | undefined)?.$el
  if (!container || !thumbElement?.getBoundingClientRect) return
  const elements = Array.from(container.querySelectorAll<HTMLDivElement>("[data-mark]"))
  const thumbHalfWidth = thumbElement.getBoundingClientRect().width / 2
  for (const element of elements) {
    element.style.width = ""
    element.style.display = ""
  }
  const place = () => {
    if (!sliderWidth.value) return
    elements.forEach((element, index) => {
      const valuePercent = (sortedMarks.value[index]!.value - props.min) / (props.max - props.min)
      const width = element.getBoundingClientRect().width
      const smoothedThumb = thumbHalfWidth - valuePercent * (thumbHalfWidth / 0.5)
      const left = valuePercent * sliderWidth.value + smoothedThumb - width / 2
      element.style.left = `${Math.max(0, Math.min(left, sliderWidth.value - width))}px`
    })
  }
  const collide = () =>
    elements.some((element, index) => {
      const next = elements[index + 1]
      return !!next && element.getBoundingClientRect().right + MINIMUM_MARK_SPACING_PX > next.getBoundingClientRect().left
    })
  place()
  if (collide()) {
    for (const element of elements) element.style.width = "min-content"
    place()
    if (collide()) for (const element of elements) element.style.display = "none"
  }
  const tallest = Math.max(0, ...elements.map((element) => element.getBoundingClientRect().height))
  container.style.height = tallest > 0 ? `${tallest}px` : ""
}

let resizeObserver: ResizeObserver | undefined
let media: MediaQueryList | undefined
const onMedia = () => (isTabletAndUp.value = !!media?.matches)
onMounted(() => {
  mounted.value = true
  media = window.matchMedia?.("(min-width: 768px)")
  onMedia()
  media?.addEventListener("change", onMedia)
  if (measure.value && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(([entry]) => (sliderWidth.value = entry?.contentRect.width ?? 0))
    resizeObserver.observe(measure.value)
  }
})
watch([sortedMarks, sliderWidth, () => props.min, () => props.max], () => nextTick(positionMarks))
onBeforeUnmount(() => {
  clearTimeout(debounceTimer)
  resizeObserver?.disconnect()
  media?.removeEventListener("change", onMedia)
})
</script>

<template>
  <div :class="s.SliderWrap">
    <div :class="s.SliderLabel">
      <label :id="`${id}-label`" :for="id" class="flex-1"><slot name="label">{{ label }}</slot></label>
      <Tooltip v-if="resetValue !== undefined" :content="resetTooltip" compact>
        <Button
          size="2xs"
          variant="ghost"
          color="secondary"
          :class="s.Reset"
          :aria-label="resetTooltip"
          :data-hide="disabled || (resetValue === model && !pointerDown)"
          @click="setValue(resetValue)"
        >
          <Reload />
        </Button>
      </Tooltip>
      <div :class="s.SliderValue" @click="input?.focus()">
        <span v-if="prefixUnit" :class="s.ValueUnit">{{ prefixUnit }}</span>
        <input
          :id="id"
          ref="input"
          :class="s.ValueInput"
          :style="{ width: `${Math.ceil(inputWidth)}px` }"
          :value="inputValue"
          type="text"
          :disabled="disabled"
          @keydown="onKeyDown"
          @click.stop
          @blur="onInputBlur"
          @focus="onInputFocus"
          @input="onInput"
        />
        <span v-if="unit" :class="s.ValueUnit">{{ unit }}</span>
      </div>
    </div>
    <div :class="s.SliderContainer">
      <SliderRoot
        :class="s.Slider"
        :model-value="[model]"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        :style="
          toCssVariables({
            'slider-duration': `${duration}ms`,
            'slider-track-color': trackColor,
            'slider-range-color': rangeColor,
          })
        "
        @update:model-value="(values) => values?.[0] !== undefined && setValue(values[0])"
        @pointerdown="pointerDown = true"
        @pointerup="pointerDown = false"
      >
        <SliderTrack :class="s.Track"><SliderRange :class="s.Range" /></SliderTrack>
        <SliderThumb ref="thumb" :class="s.Thumb" :aria-labelledby="`${id}-label`" />
      </SliderRoot>
      <div v-if="sortedMarks.length" ref="marksContainer" :class="s.MarksContainer">
        <div ref="measure">
          <div v-for="mark in sortedMarks" :key="mark.value" :class="s.Mark" data-mark>
            <span :class="s.MarkLabel">{{ mark.label }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
