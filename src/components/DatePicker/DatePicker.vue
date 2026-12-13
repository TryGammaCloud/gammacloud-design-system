<script setup lang="ts">
import type { DateTime } from "luxon"
import { computed, ref } from "vue"
import { Calendar } from "../../icons"
import { isBefore } from "../../lib/dateUtils"
import type { ControlSize, Variants } from "../../types"
import { Popover, PopoverContent, PopoverTrigger } from "../Popover"
import { SelectControl } from "../SelectControl"
import DateCalendar from "./DateCalendar.vue"

/**
 * Port of Apps SDK UI's `<DatePicker>` (Luxon dates): a select-like trigger opening a month calendar.
 * `v-model` holds a `DateTime` or `null`.
 */
const props = withDefaults(
  defineProps<{
    id?: string
    min?: DateTime
    max?: DateTime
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
    triggerClass?: string
    triggerShowIcon?: boolean
    /** Luxon format of the date in the trigger. */
    triggerDateFormat?: string
    clearable?: boolean
    block?: boolean
  }>(),
  {
    id: undefined,
    min: undefined,
    max: undefined,
    side: "bottom",
    sideOffset: 8,
    align: "center",
    alignOffset: undefined,
    disabled: false,
    placeholder: "Select date...",
    variant: "outline",
    pill: true,
    size: "md",
    dropdownIconType: undefined,
    triggerClass: undefined,
    triggerShowIcon: true,
    triggerDateFormat: "MM/dd/yy",
    clearable: false,
    block: false,
  },
)
const model = defineModel<DateTime | null>({ default: null })
const open = ref(false)

if (props.min && props.max && !isBefore(props.min, props.max))
  throw new Error("DatePicker error: `min` date must be before the `max` date")

const label = computed(() => model.value?.toFormat(props.triggerDateFormat) ?? props.placeholder)
const onInteract = (event: PointerEvent | KeyboardEvent) => {
  if (event instanceof KeyboardEvent) open.value = true
}
const select = (value: DateTime) => {
  model.value = value
  open.value = false
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger>
      <SelectControl
        :id="id"
        :class="triggerClass"
        :selected="!!model"
        :variant="variant"
        :pill="pill"
        :block="block"
        :size="size"
        :disabled="disabled"
        :start-icon="triggerShowIcon ? Calendar : undefined"
        :dropdown-icon-type="dropdownIconType"
        :clearable="clearable"
        @interact="onInteract"
        @clear="model = null"
      >
        <span class="tabular-nums">{{ label }}</span>
      </SelectControl>
    </PopoverTrigger>
    <PopoverContent
      :min-width="230"
      :side="side"
      :side-offset="sideOffset"
      :align="align"
      :align-offset="alignOffset ?? (align === 'center' ? 0 : -5)"
    >
      <DateCalendar :value="model" :min="min" :max="max" @select="select" />
    </PopoverContent>
  </Popover>
</template>
