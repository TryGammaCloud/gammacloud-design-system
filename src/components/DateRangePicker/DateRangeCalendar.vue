<script setup lang="ts">
import { DateTime, Interval } from "luxon"
import { computed, ref, watch } from "vue"
import { Check, ChevronLeft, ChevronRight } from "../../icons"
import { useBreakpoint } from "../../hooks/useBreakpoint"
import { isBefore, isSameDay } from "../../lib/dateUtils"
import { Button } from "../Button"
import CalendarMonth from "../DatePicker/CalendarMonth.vue"
import { useCalendarHeight } from "../DatePicker/useCalendarHeight"
import { TransitionGroup } from "../Transition"
import s from "./Calendar.module.css"
import type { DateRange, DateRangeShortcut } from "./types"

const STEP_DISTANCE_PX = 210 + 32

const props = defineProps<{
  value: DateRange | null
  min?: DateTime
  max?: DateTime
  maxRangeDays?: number
  shortcuts?: DateRangeShortcut[]
}>()
const emit = defineEmits<{ (event: "change", value: DateRange, shortcut?: DateRangeShortcut): void }>()

const isSmallUp = useBreakpoint("sm")
const isMediumUp = useBreakpoint("md")
const container = ref<HTMLDivElement>()
const selection = ref<DateRange | null>(null)
const steps = ref(0)
const viewKey = ref(0)
// On two-month layouts, the left month moves back when the next one would pass `max`.
const leftDateFor = (target: DateTime) =>
  isSmallUp.value && props.max && !isBefore(target.endOf("month"), props.max) ? target.minus({ months: 1 }) : target
const leftDate = ref<DateTime>(leftDateFor(props.value?.[0] ?? DateTime.now()))
const rightDate = computed(() =>
  isSmallUp.value ? leftDate.value.plus({ months: 1 }).startOf("month") : leftDate.value.startOf("month"),
)
const canGoBack = computed(() => !props.min || isBefore(props.min, leftDate.value.startOf("month")))
const canGoForward = computed(() => !props.max || isBefore(rightDate.value.endOf("month"), props.max))
const displayed = computed(() => selection.value ?? props.value)
const rangeEndLimit = computed(() =>
  selection.value && props.maxRangeDays != null ? selection.value[0].plus({ days: props.maxRangeDays - 1 }) : undefined,
)
const months = computed(() =>
  isSmallUp.value
    ? [
        { date: leftDate.value, left: steps.value * STEP_DISTANCE_PX },
        { date: rightDate.value, left: (steps.value + 1) * STEP_DISTANCE_PX },
      ]
    : [{ date: leftDate.value, left: steps.value * STEP_DISTANCE_PX }],
)

const step = (direction: 1 | -1) => {
  steps.value += direction
  leftDate.value = leftDate.value.plus({ months: direction })
}
const onSelect = (day: DateTime) => {
  const start = selection.value?.[0]
  // The first click starts a range; a click before the start moves it; a later click ends it.
  if (!start || isBefore(day, start)) {
    selection.value = [day, day]
    return
  }
  emit("change", [start, day])
  selection.value = null
}
const onHover = (day: DateTime) => {
  const start = selection.value?.[0]
  if (start) selection.value = [start, isBefore(day, start) ? start : day]
}
const onLeave = () => {
  const start = selection.value?.[0]
  if (start) selection.value = [start, start]
}
const isActiveShortcut = (shortcut: DateRangeShortcut) => {
  const [start, end] = shortcut.getDateRange()
  return !!props.value && isSameDay(props.value[0], start) && isSameDay(props.value[1], end)
}

// A new value (shortcut, clear, outside change) ends the selection and recenters the view if needed.
watch(
  () => props.value,
  (value) => {
    if (!value) return
    selection.value = null
    const view = Interval.fromDateTimes(leftDate.value.startOf("month"), rightDate.value.endOf("month"))
    if (view.contains(value[0]) || view.contains(value[1])) return
    steps.value = 0
    leftDate.value = leftDateFor(value[0])
    viewKey.value += 1
  },
)
useCalendarHeight(container, leftDate)
</script>

<template>
  <div class="flex">
    <div v-if="isMediumUp && shortcuts?.length" :class="s.Shortcuts">
      <Button
        v-for="shortcut in shortcuts"
        :key="shortcut.label"
        class="mb-1"
        variant="ghost"
        color="primary"
        :pill="false"
        size="md"
        icon-size="sm"
        block
        :selected="isActiveShortcut(shortcut)"
        @click="emit('change', shortcut.getDateRange(), shortcut)"
      >
        <span :class="s.ButtonText">{{ shortcut.label }}</span>
        <Check v-if="isActiveShortcut(shortcut)" />
      </Button>
    </div>
    <div :key="`stable-view-${viewKey}`" :class="s.CalendarWrapper">
      <div ref="container" :class="s.CalendarContainer" @mouseleave="onLeave">
        <div :class="s.Previous">
          <Button
            variant="ghost"
            color="secondary"
            size="sm"
            :pill="false"
            gutter-size="2xs"
            icon-size="sm"
            aria-label="Previous month"
            :disabled="!canGoBack"
            @click="step(-1)"
          >
            <ChevronLeft />
          </Button>
        </div>
        <div :class="s.Next">
          <Button
            variant="ghost"
            color="secondary"
            size="sm"
            :pill="false"
            gutter-size="2xs"
            icon-size="sm"
            aria-label="Next month"
            :disabled="!canGoForward"
            @click="step(1)"
          >
            <ChevronRight />
          </Button>
        </div>
        <div :class="s.CalendarRange" :style="{ transform: `translate(${steps * -1 * STEP_DISTANCE_PX}px, 0)` }">
          <TransitionGroup :enter-duration="400" :exit-duration="400">
            <CalendarMonth
              v-for="month in months"
              :key="month.date.toFormat('yyyy-MM')"
              :styles="s"
              range
              :date="month.date"
              :left="month.left"
              :min="min"
              :max="max"
              :selected-start="displayed?.[0]"
              :selected-end="displayed?.[1]"
              :range-end-limit="rangeEndLimit"
              @select="onSelect"
              @hover="onHover"
            />
          </TransitionGroup>
        </div>
      </div>
    </div>
  </div>
</template>
