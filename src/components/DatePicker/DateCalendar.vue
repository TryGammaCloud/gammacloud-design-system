<script setup lang="ts">
import { DateTime, Interval } from "luxon"
import { computed, ref, watch } from "vue"
import { ChevronLeft, ChevronRight } from "../../icons"
import { isBefore } from "../../lib/dateUtils"
import { Button } from "../Button"
import { TransitionGroup } from "../Transition"
import s from "./Calendar.module.css"
import CalendarMonth from "./CalendarMonth.vue"
import { useCalendarHeight } from "./useCalendarHeight"

const STEP_DISTANCE_PX = 210 + 32

const props = defineProps<{ value: DateTime | null; min?: DateTime; max?: DateTime }>()
const emit = defineEmits<{ (event: "select", value: DateTime): void }>()

const container = ref<HTMLDivElement>()
const steps = ref(0)
const viewKey = ref(0)
const calendarDate = ref<DateTime>(props.value ?? DateTime.now())
const canGoBack = computed(() => !props.min || isBefore(props.min, calendarDate.value.startOf("month")))
const canGoForward = computed(() => !props.max || isBefore(calendarDate.value.endOf("month"), props.max))
const step = (direction: 1 | -1) => {
  steps.value += direction
  calendarDate.value = calendarDate.value.plus({ months: direction })
}

// A value outside the visible month (changed from outside) resets the view on it.
watch(
  () => props.value,
  (value) => {
    if (!value) return
    const view = Interval.fromDateTimes(calendarDate.value.startOf("month"), calendarDate.value.endOf("month"))
    if (view.contains(value)) return
    steps.value = 0
    calendarDate.value = value
    viewKey.value += 1
  },
)
useCalendarHeight(container, calendarDate)
</script>

<template>
  <div :key="`stable-view-${viewKey}`" :class="s.CalendarWrapper">
    <div ref="container" :class="s.CalendarContainer">
      <div :class="s.Previous">
        <Button
          variant="ghost"
          color="secondary"
          size="sm"
          gutter-size="2xs"
          :pill="false"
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
          gutter-size="2xs"
          :pill="false"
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
            :key="calendarDate.toFormat('yyyy-MM')"
            :styles="s"
            :date="calendarDate"
            :left="steps * STEP_DISTANCE_PX"
            :min="min"
            :max="max"
            :selected-start="value"
            :selected-end="value"
            @select="emit('select', $event)"
          />
        </TransitionGroup>
      </div>
    </div>
  </div>
</template>
