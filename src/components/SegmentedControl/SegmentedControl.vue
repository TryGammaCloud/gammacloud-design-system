<script setup lang="ts" generic="T extends string">
import { ToggleGroupRoot } from "reka-ui"
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue"
import { waitForAnimationFrame } from "../../lib/helpers"
import type { ControlSize, Sizes } from "../../types"
import s from "./SegmentedControl.module.css"

/** Port of Apps SDK UI's `<SegmentedControl>` (Reka UI toggle group). `v-model` holds the selected option. */
const props = withDefaults(
  defineProps<{
    ariaLabel: string
    size?: ControlSize
    gutterSize?: Sizes<"2xs" | "xs" | "sm" | "md" | "lg" | "xl">
    disabled?: boolean
    block?: boolean
    pill?: boolean
  }>(),
  { size: "md", gutterSize: undefined, disabled: false, block: false, pill: true },
)
const model = defineModel<T>({ required: true })
const root = ref<{ $el: HTMLElement }>()
const thumb = ref<HTMLDivElement>()

const applyThumbSizing = (attemptScroll: boolean) => {
  const element = root.value?.$el
  const indicator = thumb.value
  const active = element?.querySelector<HTMLElement>('[data-state="on"]')
  if (!element || !indicator || !active) return
  const rootWidth = element.clientWidth
  let width = Math.floor(active.clientWidth)
  const offset = active.offsetLeft
  // Subpixel widths can push the thumb against the edge.
  if (rootWidth - (width + offset) < 2) width -= 1
  indicator.style.width = `${width}px`
  indicator.style.transform = `translateX(${offset}px)`
  if (element.scrollWidth > rootWidth && attemptScroll) {
    const buffer = rootWidth * 0.15
    const left = active.offsetLeft
    if (left < element.scrollLeft + buffer || left + width > element.scrollLeft + rootWidth - buffer)
      active.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }
}

let observer: ResizeObserver | undefined
onMounted(() => {
  applyThumbSizing(false)
  waitForAnimationFrame(() => {
    if (thumb.value) thumb.value.style.transition = "width 300ms var(--cubic-enter), transform 300ms var(--cubic-enter)"
  })
  if (typeof ResizeObserver !== "undefined" && root.value?.$el) {
    observer = new ResizeObserver(() => {
      const indicator = thumb.value
      if (!indicator) return
      const transition = indicator.style.transition
      indicator.style.transition = ""
      applyThumbSizing(false)
      indicator.style.transition = transition
    })
    observer.observe(root.value.$el)
  }
})
onBeforeUnmount(() => observer?.disconnect())
watch([model, () => props.size, () => props.gutterSize, () => props.pill], () => nextTick(() => applyThumbSizing(true)))

// A segmented control always has a value: ignore the deselection of the active option.
const onUpdate = (value: unknown) => {
  if (typeof value === "string" && value) model.value = value as T
}
</script>

<template>
  <ToggleGroupRoot
    ref="root"
    type="single"
    :model-value="model"
    :loop="false"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :class="s.SegmentedControl"
    :data-block="block ? '' : undefined"
    :data-pill="pill ? '' : undefined"
    :data-size="size"
    :data-gutter-size="gutterSize"
    @update:model-value="onUpdate"
  >
    <div ref="thumb" :class="s.SegmentedControlThumb" />
    <slot />
  </ToggleGroupRoot>
</template>
