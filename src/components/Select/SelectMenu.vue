<script setup lang="ts" generic="T extends Option">
import clsx from "clsx"
import { computed, nextTick, onMounted, ref, useId, watch } from "vue"
import { Check, Info, Search } from "../../icons"
import { waitForAnimationFrame } from "../../lib/helpers"
import { Input } from "../Input"
import { Tooltip } from "../Tooltip"
import s from "./Select.module.css"
import {
  createTypeahead,
  DEFAULT_OPTIONS_LIMIT,
  filterOptions,
  findNextOption,
  findOptionByValue,
  findPreviousOption,
  getFirstValidOption,
  getTypeaheadOption,
  HARD_OPTIONS_LIMIT,
  isOptionGroupArray,
  isValidTypeaheadChar,
  type Option,
  type Options,
  type SearchPredicate,
  type SelectAction,
} from "./utils"

/** Listbox of a `<Select>`: search, options (flat, so that the keyboard can crawl them), limits and actions. */
const props = defineProps<{
  options: Options<T>
  multiple: boolean
  /** Selected values, locked for single selects while the menu is open. */
  selected: string[]
  searchable: boolean
  searchPlaceholder: string
  searchEmptyMessage: string
  searchPredicate: SearchPredicate<T>
  actions: SelectAction[]
  optionClass?: string
}>()
const emit = defineEmits<{
  (event: "select", option: T, remove: boolean): void
  (event: "action", id: string): void
  (event: "close"): void
}>()
defineSlots<{ option?(props: T): unknown; empty?(): unknown }>()

type Row =
  | { kind: "heading"; key: string; label: string }
  | { kind: "option"; key: string; option: T }
  | { kind: "limit"; key: string; value: string; label: string; group: string; next: string }
  | { kind: "hardLimit"; key: string; hidden: number }

const listId = `select-list-${useId()}`
const menu = ref<HTMLDivElement>()
const list = ref<HTMLDivElement>()
const searchInput = ref<InstanceType<typeof Input>>()
const searchTerm = ref("")
const expandedGroups = ref(new Set<string>())
const typeahead = createTypeahead()
const selectedSet = computed(() => new Set(props.selected))
const highlightedValue = ref<string>(props.selected[0] || getFirstValidOption(props.options)?.value || "")

const filteredOptions = computed(() => filterOptions(props.options, searchTerm.value, props.searchPredicate))

const rows = computed<Row[]>(() => {
  const options = filteredOptions.value
  if (!isOptionGroupArray(options)) {
    const visible: Row[] = options
      .slice(0, HARD_OPTIONS_LIMIT)
      .map((option) => ({ kind: "option", key: option.value, option }))
    if (options.length > HARD_OPTIONS_LIMIT)
      visible.push({ kind: "hardLimit", key: "hard-limit", hidden: options.length - HARD_OPTIONS_LIMIT })
    return visible
  }
  return options.flatMap((group): Row[] => {
    const limit = group.optionsLimit ?? DEFAULT_OPTIONS_LIMIT
    const expandable = limit.limit < group.options.length && !searchTerm.value && !expandedGroups.value.has(group.label)
    const hardLimited = HARD_OPTIONS_LIMIT < group.options.length && !expandable
    const visible = expandable
      ? group.options.slice(0, limit.limit)
      : hardLimited
        ? group.options.slice(0, HARD_OPTIONS_LIMIT)
        : group.options
    const result: Row[] = [{ kind: "heading", key: `heading-${group.label}`, label: group.label }]
    for (const option of visible) result.push({ kind: "option", key: option.value, option })
    if (expandable)
      result.push({
        kind: "limit",
        key: `limit-${group.label}`,
        value: `group-limit-${group.label}`,
        label: limit.label,
        group: group.label,
        next: group.options[limit.limit]?.value ?? "",
      })
    if (hardLimited)
      result.push({ kind: "hardLimit", key: `hard-${group.label}`, hidden: group.options.length - HARD_OPTIONS_LIMIT })
    return result
  })
})

const highlight = (value: string) => {
  if (highlightedValue.value !== value) highlightedValue.value = value
}
const clearHighlight = (value: string) => {
  if (highlightedValue.value === value) highlightedValue.value = ""
}

const choose = (option: T) => {
  if (option.disabled) return
  const isSelected = selectedSet.value.has(option.value)
  emit("select", option, props.multiple && isSelected)
  if (!props.multiple) emit("close")
}
const expandGroup = (row: Extract<Row, { kind: "limit" }>) => {
  expandedGroups.value = new Set(expandedGroups.value).add(row.group)
  highlightedValue.value = row.next
}
const runAction = (id: string) => {
  emit("action", id)
  emit("close")
}
const onActionKeyDown = (event: KeyboardEvent, id: string) => {
  if (event.key === "Tab") return
  event.stopPropagation()
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault()
    runAction(id)
  }
}

const onKeyDown = (event: KeyboardEvent) => {
  const element = menu.value
  if (!element) return
  const isFocusedInSearch = document.activeElement === searchInput.value?.input
  const moveTo = (value: string, node: Element) => {
    highlightedValue.value = value
    node.scrollIntoView?.({ block: "nearest" })
  }
  const highlightSelectedOrFirst = () => {
    const first = props.selected[0]
    const selectedNode = first ? findOptionByValue(first, element) : null
    if (first && selectedNode) return moveTo(first, selectedNode)
    const valid = getFirstValidOption(filteredOptions.value)
    const validNode = valid && findOptionByValue(valid.value, element)
    if (valid && validNode) moveTo(valid.value, validNode)
  }
  const pressHighlighted = () => {
    findOptionByValue(highlightedValue.value, element)?.dispatchEvent(
      new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerType: "mouse" }),
    )
  }

  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp": {
      event.preventDefault()
      if (!highlightedValue.value || !findOptionByValue(highlightedValue.value, element)) return highlightSelectedOrFirst()
      const node =
        event.key === "ArrowDown"
          ? findNextOption(highlightedValue.value, element)
          : findPreviousOption(highlightedValue.value, element)
      const value = node?.getAttribute("data-option-id")
      if (node && value) moveTo(value, node)
      return
    }
    case "Enter":
      event.preventDefault()
      return pressHighlighted()
    case " ":
      if (searchTerm.value.trim() && isFocusedInSearch) return
      event.preventDefault()
      return pressHighlighted()
    default:
      break
  }

  if (isValidTypeaheadChar(event.key) && !isFocusedInSearch) {
    event.stopPropagation()
    const match = getTypeaheadOption(props.options, typeahead(event.key), highlightedValue.value)
    const node = match && findOptionByValue(match.value, element)
    if (match && node) moveTo(match.value, node)
  }
}

onMounted(() => {
  waitForAnimationFrame(() => {
    if (!menu.value) return
    findOptionByValue(highlightedValue.value, menu.value)?.scrollIntoView?.({ block: "center" })
  })
  const target = searchInput.value?.input ?? menu.value
  target?.focus({ preventScroll: true })
})

// A new search scrolls back to the top and highlights the first result.
watch(filteredOptions, async (options) => {
  await nextTick()
  if (list.value) list.value.scrollTop = 0
  const first = getFirstValidOption(options)
  if (first) highlightedValue.value = first.value
})
</script>

<template>
  <div :id="listId" ref="menu" :class="s.MenuInner" tabindex="0" @keydown="onKeyDown">
    <div v-if="searchable" :class="s.Search">
      <Input
        ref="searchInput"
        v-model="searchTerm"
        :placeholder="searchPlaceholder"
        autocomplete="off"
        autocorrect="off"
        :spellcheck="false"
        aria-autocomplete="list"
        role="combobox"
        :aria-controls="listId"
        aria-expanded="true"
      >
        <template #start><Search width="16" height="16" class="fill-secondary" /></template>
      </Input>
    </div>

    <template v-if="!rows.length">
      <div v-if="$slots.empty" :class="s.SearchEmpty"><slot name="empty" /></div>
      <p v-else :class="s.SearchEmpty" data-text-only>{{ searchEmptyMessage }}</p>
    </template>
    <div v-else ref="list" :class="s.OptionsList" role="listbox" :aria-multiselectable="multiple || undefined">
      <template v-for="row in rows" :key="row.key">
        <div v-if="row.kind === 'heading'" :class="s.OptionGroupHeading">
          <div :class="s.OptionIndicatorSlot" />
          {{ row.label }}
        </div>
        <div
          v-else-if="row.kind === 'option'"
          :class="clsx(s.Option, optionClass)"
          role="option"
          :data-option-id="row.option.value"
          :data-highlight="row.option.value === highlightedValue ? '' : undefined"
          :aria-selected="row.option.value === highlightedValue"
          :data-selected="selectedSet.has(row.option.value) ? '' : undefined"
          :aria-disabled="row.option.disabled || undefined"
          :data-disabled="row.option.disabled ? '' : undefined"
          @pointerup="choose(row.option)"
          @pointermove="!row.option.disabled && highlight(row.option.value)"
          @pointerleave="!row.option.disabled && clearHighlight(row.option.value)"
        >
          <div :class="s.PressableInner">
            <div :class="s.OptionInner">
              <div :class="s.OptionIndicatorSlot">
                <Check v-if="selectedSet.has(row.option.value)" :class="s.OptionCheck" />
              </div>
              <slot name="option" v-bind="row.option">{{ row.option.label }}</slot>
              <Tooltip
                v-if="row.option.tooltip"
                :content="row.option.tooltip.content"
                :max-width="row.option.tooltip.maxWidth"
                side="right"
              >
                <Info />
              </Tooltip>
            </div>
            <div v-if="row.option.description" :class="s.OptionInner">
              <div :class="s.OptionIndicatorSlot" />
              {{ row.option.description }}
            </div>
          </div>
        </div>
        <div
          v-else-if="row.kind === 'limit'"
          :class="clsx(s.Option, s.OptionsLimit)"
          role="option"
          :data-option-id="row.value"
          :data-highlight="row.value === highlightedValue ? '' : undefined"
          :aria-selected="row.value === highlightedValue"
          @pointerup="expandGroup(row)"
          @pointermove="highlight(row.value)"
          @pointerleave="clearHighlight(row.value)"
        >
          <div :class="clsx(s.PressableInner, s.OptionInner)">
            <div :class="s.OptionIndicatorSlot" />
            {{ row.label }}
          </div>
        </div>
        <div v-else :class="s.OptionHardLimitHeading">
          <div :class="s.OptionIndicatorSlot" />
          …and {{ row.hidden.toLocaleString() }} more options. Use search to refine results further.
        </div>
      </template>
    </div>

    <div v-if="actions.length" :class="s.ActionsContainer">
      <div
        v-for="action in actions"
        :key="action.id"
        :class="s.Action"
        tabindex="0"
        @pointerup="runAction(action.id)"
        @keydown="onActionKeyDown($event, action.id)"
      >
        <div :class="clsx(s.ActionInner, action.class)">
          <component :is="action.icon" v-if="action.icon" role="presentation" />
          {{ action.label }}
        </div>
      </div>
    </div>
  </div>
</template>
