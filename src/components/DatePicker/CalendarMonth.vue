<script setup lang="ts">
import { DateTime, Interval } from "luxon"
import { computed } from "vue"
import { chunkIntoWeeks, getDaysOfMonth, isAfter, isSameDay, isToday } from "../../lib/dateUtils"

/** One month of a date or date range calendar. `styles` is the CSS module of the picker. */
const props = defineProps<{
  styles: Record<string, string>
  date: DateTime
  /** Left offset, in pixels, locked on mount so that months slide together. */
  left: number
  min?: DateTime
  max?: DateTime
  selectedStart?: DateTime | null
  selectedEnd?: DateTime | null
  range?: boolean
  /** While selecting a range, last selectable day. */
  rangeEndLimit?: DateTime
}>()
const emit = defineEmits<{ (event: "select" | "hover", value: DateTime): void }>()

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const position = props.left
const startOfMonth = computed(() => props.date.startOf("month"))
const weeks = computed(() => {
  const blank: (DateTime | null)[] = new Array(startOfMonth.value.weekday % 7).fill(null)
  return chunkIntoWeeks([...blank, ...getDaysOfMonth(startOfMonth.value)] as DateTime[], 7) as (DateTime | null)[][]
})
const enabledInterval = computed(() =>
  Interval.fromDateTimes(props.min ?? startOfMonth.value, props.max ?? props.date.endOf("month")),
)
const selectedInterval = computed(() =>
  props.selectedStart && props.selectedEnd
    ? Interval.fromDateTimes(props.selectedStart.startOf("day"), props.selectedEnd.endOf("day"))
    : null,
)
const hasRange = computed(
  () => !!props.selectedStart && !!props.selectedEnd && !isSameDay(props.selectedStart, props.selectedEnd),
)

const dayState = (day: DateTime) => {
  const enabled = enabledInterval.value.contains(day) && !(props.rangeEndLimit && isAfter(day, props.rangeEndLimit))
  const isStart = enabled && !!props.selectedStart && isSameDay(day, props.selectedStart)
  const isEnd = enabled && !!props.selectedEnd && isSameDay(day, props.selectedEnd)
  const inRange = hasRange.value && !!selectedInterval.value?.contains(day)
  const flag = (value: boolean) => (value ? "" : undefined)
  const attributes = props.range
    ? {
        "data-is-start": flag(isStart),
        "data-is-end": flag(isEnd),
        "data-is-in-range": flag(inRange),
        // Trails fade the range into the previous or next month, except at a week boundary.
        "data-is-first-range-trail": flag(day.day === 1 && day.weekday !== 7 && inRange && !isStart),
        "data-is-last-range-trail": flag(day.day === day.daysInMonth && day.weekday !== 6 && inRange && !isEnd),
      }
    : { "data-is-selected": flag(isStart) }
  return { enabled, today: isToday(day), attributes }
}
</script>

<template>
  <div :class="styles.Calendar" :style="{ left: `${position}px` }" data-calendar>
    <p :class="styles.MonthLabel">{{ startOfMonth.monthLong }} {{ startOfMonth.year }}</p>
    <div :class="styles.Week">
      <div v-for="label in DAY_LABELS" :key="label" :class="styles.DayLabel">{{ label }}</div>
    </div>
    <div v-for="(week, weekIndex) in weeks" :key="weekIndex" :class="styles.Week">
      <template v-for="(day, dayIndex) in week" :key="dayIndex">
        <div v-if="!day" :class="styles.Day" />
        <div v-else :class="styles.Day" v-bind="dayState(day).attributes">
          <button
            type="button"
            :class="styles.InteractiveDay"
            :disabled="!dayState(day).enabled"
            @click="emit('select', day)"
            @mouseenter="emit('hover', day)"
          >
            {{ day.day }}
            <span v-if="dayState(day).today" :class="styles.TodayDot" />
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
