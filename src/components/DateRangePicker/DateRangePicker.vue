<script setup lang="ts">
import clsx from "clsx"
import type { DateTime } from "luxon"
import { computed, ref } from "vue"
import { Calendar, ChevronLeft, ChevronRight } from "../../icons"
import { getMonthStartAndEnd, isBefore, isSameDay } from "../../lib/dateUtils"
import type { ControlSize, Variants } from "../../types"
import { Button } from "../Button"
import { Popover, PopoverContent, PopoverTrigger } from "../Popover"
import { SelectControl } from "../SelectControl"
import DateRangeCalendar from "./DateRangeCalendar.vue"
import s from "./Trigger.module.css"
import type { DateRange, DateRangeShortcut } from "./types"

/**
 * Port of Apps SDK UI's `<DateRangePicker>` (Luxon dates): two months side by side (one on small
 * screens), optional shortcuts, `maxRangeDays`, and a month stepper in the trigger when
 * `triggerStepperUnit="month"` and the range is a whole month. `v-model` holds `[start, end]` or `null`;
 * `change` also gives the shortcut used.
 */
const props = withDefaults(
  defineProps<{
    min?: DateTime
    max?: DateTime
    maxRangeDays?: number
    shortcuts?: DateRangeShortcut[]
    side?: "top" | "right" | "bottom" | "left"
    sideOffset?: number
    align?: "start" | "center" | "end"
    alignOffset?: number
    disabled?: boolean
    placeholder?: string
    variant?: Variants<"soft" | "outline" | "ghost">
    pill?: boolean
    size?: ControlSize
    dropdownIconType?: "chevronDown" | "dropdown" | "none"
    triggerStepperUnit?: "month"
    triggerClass?: string
    triggerShowIcon?: boolean
    triggerDateFormat?: string
    clearable?: boolean
    block?: boolean
  }>(),
  {
    min: undefined,
    max: undefined,
    maxRangeDays: undefined,
    shortcuts: undefined,
    side: "bottom",
    sideOffset: 8,
    align: "center",
    alignOffset: undefined,
    disabled: false,
    placeholder: "Select date range...",
    variant: "outline",
    pill: true,
    size: "md",
    dropdownIconType: undefined,
    triggerStepperUnit: undefined,
    triggerClass: undefined,
    triggerShowIcon: true,
    triggerDateFormat: "MM/dd/yy",
    clearable: false,
    block: false,
  },
)
const model = defineModel<DateRange | null>({ default: null })
const emit = defineEmits<{ (event: "change", value: DateRange | null, shortcut?: DateRangeShortcut): void }>()
const open = ref(false)

if (props.min && props.max && !isBefore(props.min, props.max))
  throw new Error("DateRangePicker error: `min` date must be before the `max` date")

const setValue = (value: DateRange | null, shortcut?: DateRangeShortcut) => {
  model.value = value
  emit("change", value, shortcut)
}
const bounds = computed(() => ({ min: props.min, max: props.max }))
const isStepperView = computed(() => {
  if (!model.value || !props.triggerStepperUnit) return false
  const [start, end] = model.value
  const [monthStart, monthEnd] = getMonthStartAndEnd(start, bounds.value)
  return isSameDay(monthStart, start) && isSameDay(monthEnd, end)
})
const canGoBack = computed(() => !!model.value && (!props.min || isBefore(props.min, model.value[0].startOf("month"))))
const canGoForward = computed(() => !!model.value && (!props.max || isBefore(model.value[1].endOf("month"), props.max)))
const stepMonth = (direction: 1 | -1) => {
  if (model.value) setValue(getMonthStartAndEnd(model.value[0].plus({ months: direction }), bounds.value))
}
const activeShortcut = computed(() => {
  const value = model.value
  if (!value || !props.shortcuts?.length) return undefined
  return props.shortcuts.find((shortcut) => {
    const [start, end] = shortcut.getDateRange()
    return isSameDay(start, value[0]) && isSameDay(end, value[1])
  })
})
const onInteract = (event: PointerEvent | KeyboardEvent) => {
  if (event instanceof KeyboardEvent) open.value = true
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger>
      <SelectControl
        :class="clsx(isStepperView && s.StepperControl, triggerClass)"
        :selected="!!model"
        :variant="variant"
        :pill="pill"
        :block="block"
        :size="size"
        :disabled="disabled"
        :start-icon="triggerShowIcon && !isStepperView ? Calendar : undefined"
        :dropdown-icon-type="isStepperView ? 'none' : dropdownIconType"
        :clearable="clearable && !isStepperView"
        @interact="onInteract"
        @clear="setValue(null)"
      >
        <span v-if="isStepperView && model" class="flex">
          <Button
            :class="s.StepperPrevious"
            color="secondary"
            variant="ghost"
            size="3xs"
            uniform
            pill
            aria-label="Previous month"
            :disabled="disabled || !canGoBack"
            @pointerdown.stop="stepMonth(-1)"
            @click.stop
          >
            <ChevronLeft />
          </Button>
          <span :class="clsx(s.TriggerText, 'min-w-[120px] text-center')">{{ model[0].monthLong }} {{ model[0].year }}</span>
          <Button
            :class="s.StepperNext"
            color="secondary"
            variant="ghost"
            size="3xs"
            uniform
            pill
            aria-label="Next month"
            :disabled="disabled || !canGoForward"
            @pointerdown.stop="stepMonth(1)"
            @click.stop
          >
            <ChevronRight />
          </Button>
        </span>
        <span v-else-if="activeShortcut" class="inline-block">{{ activeShortcut.label }}</span>
        <span v-else-if="model && isSameDay(model[0], model[1])" class="inline-block tabular-nums">
          {{ model[0].toFormat(triggerDateFormat) }}
        </span>
        <span v-else-if="model" class="inline-block tabular-nums">
          {{ model[0].toFormat(triggerDateFormat) }}<span :class="s.RangeTextSeparator">-</span
          >{{ model[1].toFormat(triggerDateFormat) }}
        </span>
        <template v-else>{{ placeholder }}</template>
      </SelectControl>
    </PopoverTrigger>
    <PopoverContent
      :min-width="230"
      :side="side"
      :side-offset="sideOffset"
      :align="align"
      :align-offset="alignOffset ?? (align === 'center' ? 0 : -5)"
    >
      <DateRangeCalendar
        :value="model"
        :min="min"
        :max="max"
        :max-range-days="maxRangeDays"
        :shortcuts="shortcuts"
        @change="setValue"
      />
    </PopoverContent>
  </Popover>
</template>
