<script setup lang="ts" generic="T extends Option">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from "reka-ui"
import { type Component, computed, ref, useId } from "vue"
import { toCssVariables } from "../../lib/helpers"
import type { ControlSize, Variants } from "../../types"
import { SelectControl } from "../SelectControl"
import { TransitionGroup } from "../Transition"
import SelectMenu from "./SelectMenu.vue"
import s from "./Select.module.css"
import {
  createTypeahead,
  defaultSearchPredicate,
  flattenOptions,
  getOptionByValue,
  getOptionsByValues,
  getTypeaheadOption,
  isValidTypeaheadChar,
  type Option,
  type Options,
  type PopoverAlign,
  type PopoverSide,
  type SearchPredicate,
  type SelectAction,
} from "./utils"

// Other attributes (aria-label, aria-labelledby, data-*…) go to the trigger, which is the focusable control.
defineOptions({ inheritAttrs: false })

/**
 * Port of Apps SDK UI's `<Select>`: a custom listbox in a popover, single (`v-model` is a string) or
 * `multiple` (`v-model` is a string array). Past 15 options the list gets a search field. `change` emits
 * the selected option (or options); the `trigger` and `option` slots customize the rendering.
 */
const props = withDefaults(
  defineProps<{
    options: Options<T>
    multiple?: boolean
    disabled?: boolean
    id?: string
    required?: boolean
    name?: string
    placeholder?: string
    loadingPlaceholder?: string
    loading?: boolean
    variant?: Variants<"soft" | "outline" | "ghost">
    pill?: boolean
    size?: ControlSize
    dropdownIconType?: "chevronDown" | "dropdown" | "none"
    actions?: SelectAction[]
    optionClass?: string
    triggerStartIcon?: Component
    triggerClass?: string
    opticallyAlign?: "start" | "end"
    clearable?: boolean
    /** Defaults to `true`, except for the ghost variant. */
    block?: boolean
    side?: PopoverSide
    align?: PopoverAlign
    alignOffset?: number
    avoidCollisions?: boolean
    listWidth?: number | "auto"
    listMinWidth?: number | "auto"
    listMaxWidth?: number | "auto"
    searchPredicate?: SearchPredicate<T>
    searchPlaceholder?: string
    searchEmptyMessage?: string
  }>(),
  {
    multiple: false,
    disabled: false,
    id: undefined,
    required: false,
    name: undefined,
    placeholder: "Select...",
    loadingPlaceholder: "Loading...",
    loading: false,
    variant: "outline",
    pill: true,
    size: "md",
    dropdownIconType: "dropdown",
    actions: () => [],
    optionClass: undefined,
    triggerStartIcon: undefined,
    triggerClass: undefined,
    opticallyAlign: undefined,
    clearable: false,
    block: undefined,
    side: "bottom",
    align: undefined,
    alignOffset: undefined,
    avoidCollisions: true,
    listWidth: undefined,
    listMinWidth: undefined,
    listMaxWidth: "auto",
    searchPredicate: undefined,
    searchPlaceholder: "",
    searchEmptyMessage: "No results found.",
  },
)
const model = defineModel<string | string[]>({ default: "" })
const emit = defineEmits<{ (event: "change", value: T | T[]): void }>()
defineSlots<{
  /** Content of the trigger: the selected option (single) or `{ values, selectedAll }` (multiple). */
  trigger?(props: { option: Option; values: Option[]; selectedAll: boolean }): unknown
  option?(props: T): unknown
  empty?(): unknown
}>()

const triggerId = `select-trigger-${useId()}`
const open = ref(false)
const lockedValue = ref<string[]>([])
const menuElement = ref<HTMLElement>()

const values = computed<string[]>(() =>
  Array.isArray(model.value) ? model.value : model.value ? [model.value] : [],
)
const block = computed(() => props.block ?? props.variant !== "ghost")
const align = computed(() => props.align ?? (block.value ? "center" : "start"))
const alignOffset = computed(() => props.alignOffset ?? (align.value === "center" ? 0 : -5))
const listMinWidth = computed(() => props.listMinWidth ?? (block.value ? "auto" : 300))
const searchable = computed(() => flattenOptions(props.options).length > 15)
const placeholderValue = computed(() => (props.loading ? props.loadingPlaceholder : props.placeholder))
const isPlaceholder = computed(() => props.loading || values.value.length === 0)
const selectedOptions = computed(() => getOptionsByValues(props.options, values.value))
const triggerOption = computed<Option>(
  () => getOptionByValue(props.options, values.value[0] ?? "") ?? { value: "", label: placeholderValue.value },
)
const selectedAll = computed(() => flattenOptions(props.options).length <= values.value.length)
const triggerLabel = computed(() => {
  if (!props.multiple) return triggerOption.value.label
  if (selectedAll.value) return "All selected"
  if (selectedOptions.value.length === 0) return placeholderValue.value
  if (selectedOptions.value.length === 1) return selectedOptions.value[0]!.label
  return `${selectedOptions.value.length} selected`
})

const setOpen = (next: boolean) => {
  if (next && (props.loading || props.disabled)) return
  if (next === open.value) return
  if (next) lockedValue.value = props.multiple ? [] : values.value
  open.value = next
  if (!next) {
    const menu = menuElement.value
    // Give focus back to the trigger, unless it already moved elsewhere.
    setTimeout(() => {
      const active = document.activeElement
      if (active && active !== document.body && menu && !menu.contains(active)) return
      focusTrigger()
    })
  }
}

const select = (option: T, remove: boolean) => {
  if (!props.multiple) {
    model.value = option.value
    emit("change", option)
    return
  }
  const next = remove ? values.value.filter((value) => value !== option.value) : [...values.value, option.value]
  model.value = next
  emit("change", getOptionsByValues(props.options, next))
}
const clear = () => {
  if (props.multiple) {
    model.value = []
    emit("change", [])
  } else {
    model.value = ""
    emit("change", { value: "", label: "" } as T)
  }
  setOpen(false)
}
const runAction = (id: string) => props.actions.find((action) => action.id === id)?.onSelect(id)

const typeahead = createTypeahead()
const onTriggerKeyDown = (event: KeyboardEvent) => {
  if (props.multiple || !isValidTypeaheadChar(event.key)) return
  event.stopPropagation()
  const match = getTypeaheadOption(props.options, typeahead(event.key), values.value[0])
  if (match) select(match, false)
}
const onInteractOutside = (event: Event) => {
  const target = event.target
  if (target instanceof Node && document.getElementById(triggerId)?.contains(target)) event.preventDefault()
}
const prevent = (event: Event) => event.preventDefault()
const focusTrigger = () => document.getElementById(triggerId)?.focus()
</script>

<template>
  <PopoverRoot :open="open" :modal="false" @update:open="setOpen">
    <PopoverAnchor as-child>
      <SelectControl
        v-bind="$attrs"
        :id="triggerId"
        :class="triggerClass"
        :selected="!isPlaceholder"
        :variant="variant"
        :pill="pill"
        :block="block"
        :size="size"
        :disabled="disabled"
        :loading="loading"
        :start-icon="triggerStartIcon"
        :optically-align="opticallyAlign"
        :dropdown-icon-type="dropdownIconType"
        :clearable="clearable"
        aria-haspopup="listbox"
        :aria-expanded="open"
        @interact="setOpen(!open)"
        @clear="clear"
        @keydown="onTriggerKeyDown"
      >
        <slot name="trigger" :option="triggerOption" :values="selectedOptions" :selected-all="selectedAll">
          {{ triggerLabel }}
        </slot>
      </SelectControl>
    </PopoverAnchor>
    <!-- Value for native forms, beside the trigger: an input inside a role="button" is a nested control. -->
    <input
      v-if="name || id"
      :id="id"
      :name="name"
      :value="values[0] ?? ''"
      tabindex="-1"
      :required="required"
      class="sr-only w-full h-0 left-0 bottom-0 pointer-events-none"
      aria-hidden="true"
      @focus="focusTrigger"
    />
    <PopoverPortal force-mount>
      <TransitionGroup :class="s.Menu" as="div">
        <PopoverContent
          v-if="open"
          key="dropdown"
          force-mount
          :class="s.MenuList"
          :side="side"
          :side-offset="5"
          :align="align"
          :align-offset="alignOffset"
          :avoid-collisions="avoidCollisions"
          :collision-padding="{ bottom: 30, top: 30 }"
          :style="
            toCssVariables({
              'select-list-width': listWidth,
              'select-list-min-width': listMinWidth,
              'select-list-max-width': listMaxWidth,
            })
          "
          @open-auto-focus="prevent"
          @close-auto-focus="prevent"
          @interact-outside="onInteractOutside"
        >
          <SelectMenu
            :ref="(instance) => (menuElement = (instance as { $el?: HTMLElement } | null)?.$el)"
            :options="options"
            :multiple="multiple"
            :selected="multiple ? values : lockedValue"
            :searchable="searchable"
            :search-placeholder="searchPlaceholder"
            :search-empty-message="searchEmptyMessage"
            :search-predicate="searchPredicate ?? defaultSearchPredicate"
            :actions="actions"
            :option-class="optionClass"
            @select="select"
            @action="runAction"
            @close="setOpen(false)"
          >
            <template v-if="$slots.option" #option="option"><slot name="option" v-bind="option" /></template>
            <template v-if="$slots.empty" #empty><slot name="empty" /></template>
          </SelectMenu>
        </PopoverContent>
      </TransitionGroup>
    </PopoverPortal>
  </PopoverRoot>
</template>
