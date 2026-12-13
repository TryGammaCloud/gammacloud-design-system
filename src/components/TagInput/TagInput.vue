<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue"
import { X } from "../../icons"
import { toCssVariables } from "../../lib/helpers"
import type { Sizes } from "../../types"
import s from "./TagInput.module.css"

export type Tag = { value: string; valid: boolean }

/**
 * Port of Apps SDK UI's `<TagInput>`: typed values become tags on Enter, Tab or a delimiter, pasted lists
 * are split, duplicates shake, invalid values (per `validator`) are marked. `v-model` holds the tags;
 * Arrow keys and Backspace move between and remove tags.
 */
const props = withDefaults(
  defineProps<{
    id?: string
    size?: Sizes<"md" | "lg" | "xl" | "2xl" | "3xl">
    placeholder?: string
    /** Validity of a new tag, evaluated once on creation. */
    validator?: (value: string) => boolean
    /** Tags allowed before the input hides; shows a counter. */
    maxTags?: number
    autofocus?: boolean
    rows?: number
    delimiters?: string[]
    disabled?: boolean
  }>(),
  {
    id: undefined,
    size: "xl",
    placeholder: "",
    validator: undefined,
    maxTags: undefined,
    autofocus: false,
    rows: 1,
    delimiters: () => [",", " "],
    disabled: false,
  },
)
const model = defineModel<Tag[]>({ default: () => [] })
defineOptions({ inheritAttrs: false })

const INPUT_CURSOR_TOLERANCE_PX = 10
const CONTAINER_PADDING_PX = 24
const SHAKE_ANIMATION_DURATION_MS = 500

const tags = computed(() => new Map(model.value.map((tag) => [tag.value, tag])))
const currentInput = ref("")
const focused = ref(props.autofocus)
const selectedTag = ref<string | null>(null)
const duplicateTags = ref(new Set<string>())
const inputWidth = ref(0)
const input = ref<HTMLInputElement>()
const container = ref<HTMLDivElement>()
const measure = ref<HTMLSpanElement>()
const showInput = computed(() => !props.maxTags || tags.value.size < props.maxTags)
const placeholderText = computed(() => (tags.value.size === 0 ? props.placeholder : undefined))

// Focus follows the selected tag, or the input (the container once the input hides).
watch(
  [focused, selectedTag, showInput],
  async () => {
    await nextTick()
    if (!focused.value || !container.value) return
    const fallback = input.value ?? container.value
    const tag =
      selectedTag.value === null
        ? null
        : container.value.querySelector<HTMLElement>(`[data-tag="${CSS.escape(selectedTag.value)}"]`)
    ;(tag ?? fallback).focus()
  },
  { flush: "post" },
)

// The input takes the space left on the last line, or wraps to a full line.
const layout = () => {
  if (!container.value || !measure.value) return
  const rect = container.value.getBoundingClientRect()
  const tagElements = container.value.querySelectorAll<HTMLDivElement>("[data-tag]")
  const last = tagElements[tagElements.length - 1]
  const leftBound = last ? last.getBoundingClientRect().right : rect.left
  measure.value.textContent = currentInput.value || placeholderText.value || ""
  const textWidth = measure.value.getBoundingClientRect().width + INPUT_CURSOR_TOLERANCE_PX
  const remaining = rect.right - leftBound - CONTAINER_PADDING_PX
  inputWidth.value = textWidth <= remaining ? remaining : rect.right - rect.left - CONTAINER_PADDING_PX
}
watch([currentInput, placeholderText, tags], layout, { flush: "post" })

const setTags = (next: Map<string, Tag>) => (model.value = Array.from(next.values()))
const addTag = (raw: string) => {
  const value = raw.trim()
  if (!value) return
  if (tags.value.has(value)) {
    duplicateTags.value = new Set(duplicateTags.value).add(value)
    setTimeout(() => {
      const next = new Set(duplicateTags.value)
      next.delete(value)
      duplicateTags.value = next
    }, SHAKE_ANIMATION_DURATION_MS)
    return
  }
  setTags(new Map(tags.value).set(value, { value, valid: props.validator?.(value) ?? true }))
}
const removeTag = (value: string) => {
  const next = new Map(tags.value)
  next.delete(value)
  setTags(next)
  if (selectedTag.value === value) selectedTag.value = null
}
const commitInput = () => {
  if (!currentInput.value) return false
  addTag(currentInput.value)
  currentInput.value = ""
  return true
}
const selectPreviousTag = () => {
  const list = Array.from(tags.value.keys())
  if (!list.length) return
  selectedTag.value =
    selectedTag.value === null ? list[list.length - 1]! : list[Math.max(0, list.indexOf(selectedTag.value) - 1)]!
}
const selectNextTag = () => {
  if (selectedTag.value === null) return
  const list = Array.from(tags.value.keys())
  selectedTag.value = list[list.indexOf(selectedTag.value) + 1] ?? null
}
const isEmptyStartingSelection = () => !input.value || (input.value.selectionStart === 0 && input.value.selectionEnd === 0)

const containerBlur = () => {
  focused.value = false
  selectedTag.value = null
  commitInput()
}

const onContainerKeyDown = (event: KeyboardEvent) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    if (isEmptyStartingSelection()) {
      event.preventDefault()
      selectPreviousTag()
    }
  } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    if (selectedTag.value !== null) {
      event.preventDefault()
      selectNextTag()
    }
  } else if (event.key === "Backspace") {
    if (selectedTag.value !== null) removeTag(selectedTag.value)
    else if (isEmptyStartingSelection()) selectPreviousTag()
  }
}
const onInputKeyDown = (event: KeyboardEvent) => {
  if (event.key === "Enter" || props.delimiters.includes(event.key)) {
    event.preventDefault()
    commitInput()
  } else if (event.key === "Tab" && currentInput.value) {
    event.preventDefault()
    commitInput()
  }
}
const onPaste = (event: ClipboardEvent) => {
  let parts = [event.clipboardData?.getData("Text") ?? ""]
  for (const delimiter of props.delimiters) parts = parts.flatMap((part) => part.split(delimiter))
  parts = parts.filter(Boolean)
  if (parts.length > 1) {
    event.preventDefault()
    parts.forEach(addTag)
  }
}
const onMouseDown = (event: MouseEvent) => {
  focused.value = true
  const target = event.target instanceof Element ? event.target : null
  if (target?.closest("[data-tag]")) return
  selectedTag.value = null
  const element = input.value
  if (!target || !element || element.contains(target)) return
  event.preventDefault()
  const { left, right, top, bottom } = element.getBoundingClientRect()
  if (event.detail === 1) {
    if (event.clientY < top || event.clientX < left) element.setSelectionRange(0, 0)
    else if (event.clientY > bottom || event.clientX > right)
      element.setSelectionRange(element.value.length, element.value.length)
  } else {
    element.select()
  }
}
const onFocusIn = (event: FocusEvent) => {
  if (event.target instanceof Element && event.target.closest("[data-tag]")) return
  focused.value = true
}
const onFocusOut = (event: FocusEvent) => {
  const next = event.relatedTarget
  if (!(next instanceof Node)) return
  if (container.value?.contains(next)) {
    if (input.value?.contains(next)) selectedTag.value = null
    return
  }
  containerBlur()
}
const onDocumentPointerDown = (event: Event) => {
  if (focused.value && event.target instanceof Node && !container.value?.contains(event.target)) containerBlur()
}
onMounted(() => {
  document.addEventListener("mousedown", onDocumentPointerDown)
  document.addEventListener("touchstart", onDocumentPointerDown)
  layout()
})
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocumentPointerDown)
  document.removeEventListener("touchstart", onDocumentPointerDown)
})
</script>

<template>
  <div
    ref="container"
    v-bind="$attrs"
    :class="s.Container"
    :data-size="size"
    :data-focused="focused ? '' : undefined"
    :data-empty="tags.size === 0 ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    tabindex="-1"
    :style="toCssVariables({ 'min-rows': String(rows) })"
    @keydown="onContainerKeyDown"
    @mousedown="onMouseDown"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <div :class="s.TagInput">
      <div
        v-for="tag in tags.values()"
        :key="tag.value"
        :class="s.Tag"
        tabindex="-1"
        :data-tag="tag.value"
        :data-invalid="!tag.valid ? '' : undefined"
        :data-duplicate="duplicateTags.has(tag.value) ? '' : undefined"
        @click="selectedTag = tag.value"
      >
        <span class="overflow-hidden text-ellipsis" :title="tag.value">
          <span :class="s.TagValue">{{ tag.value }}</span>
        </span>
        <div :class="s.TagRemove" role="button" aria-label="Remove item" @click="removeTag(tag.value)">
          <X height="14" width="14" />
        </div>
      </div>
      <div v-if="showInput" :class="s.InputContainer">
        <span ref="measure" :class="s.InputMeasure" />
        <div :class="s.InputWrapper">
          <input
            :id="id"
            ref="input"
            v-model="currentInput"
            :class="s.Input"
            :placeholder="placeholderText"
            :style="{ width: `${inputWidth}px` }"
            :disabled="disabled"
            @paste="onPaste"
            @keydown="onInputKeyDown"
          />
        </div>
      </div>
    </div>
  </div>
  <div v-if="maxTags" :class="s.Limit">
    {{ tags.size }}<span class="mx-px">/</span>{{ maxTags }}
  </div>
</template>
