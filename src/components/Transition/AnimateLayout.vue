<script setup lang="ts">
import clsx from "clsx"
import { computed, ref } from "vue"
import {
  toCssVariables,
  toFilterProperty,
  toMsDurationProperty,
  toOpacityProperty,
  toTransformProperty,
  waitForAnimationFrame,
} from "../../lib/helpers"
import s from "./AnimateLayout.module.css"
import type { InitialTransitionDefinition, LayoutTransitionDefinition, TransitionDefinition } from "./shared"
import TransitionGroup from "./TransitionGroup.vue"

/**
 * Port of Apps SDK UI's `<AnimateLayout>`: swaps its keyed child with a transition and animates the
 * container's height (or width) from the old child's size to the new one.
 */
const props = withDefaults(
  defineProps<{
    as?: string
    class?: string
    transitionClass?: string
    hideOverflow?: boolean
    itemAnchor?: "start" | "end"
    dimension?: "width" | "height"
    layoutEnter?: LayoutTransitionDefinition
    layoutExit?: LayoutTransitionDefinition
    layoutMove?: LayoutTransitionDefinition
    enter?: TransitionDefinition
    exit?: TransitionDefinition
    initial?: InitialTransitionDefinition
    forceCompositeLayer?: boolean
    /** An initial size animation is almost never right: consider carefully before overriding. */
    preventInitialTransition?: boolean
  }>(),
  {
    as: "span",
    class: undefined,
    transitionClass: undefined,
    hideOverflow: false,
    itemAnchor: "start",
    dimension: "height",
    layoutEnter: undefined,
    layoutExit: undefined,
    layoutMove: undefined,
    enter: undefined,
    exit: undefined,
    initial: undefined,
    forceCompositeLayer: false,
    preventInitialTransition: true,
  },
)

// Keep in sync with default values in AnimateLayout.module.css
const DEFAULT_LAYOUT_MS = 300
const DEFAULT_ENTER_MS = 300
const DEFAULT_ENTER_DELAY_MS = 100
const DEFAULT_EXIT_MS = 200

const animation = computed(() => {
  const { initial, enter, exit, forceCompositeLayer, layoutEnter, layoutExit, layoutMove } = props
  const initialTransform = toTransformProperty(initial)
  const enterTransform = toTransformProperty(enter)
  const exitTransform = toTransformProperty(exit)
  const isCubic = [initialTransform, exitTransform, enterTransform].some((t) => t !== "none")
  const enterDuration = enter?.duration ?? DEFAULT_ENTER_MS
  const exitDuration = exit?.duration ?? DEFAULT_EXIT_MS
  const total = (definition: LayoutTransitionDefinition | undefined) =>
    (definition?.delay ?? 0) + (definition?.duration ?? DEFAULT_LAYOUT_MS)
  return {
    // TransitionGroup lasts as long as the longest of the item and layout transitions, so the size is
    // released to the natural layout only once everything is done.
    enterTotal: Math.max((enter?.delay ?? DEFAULT_ENTER_DELAY_MS) + enterDuration, total(layoutEnter), total(layoutMove)),
    exitTotal: Math.max((exit?.delay ?? 0) + exitDuration, total(layoutExit), total(layoutMove)),
    variables: toCssVariables({
      "tg-will-change": forceCompositeLayer ? "transform, opacity" : "auto",
      "tg-enter-opacity": toOpacityProperty(enter?.opacity ?? 1),
      "tg-enter-transform": enterTransform,
      "tg-enter-filter": toFilterProperty(enter),
      "tg-enter-duration": toMsDurationProperty(enterDuration),
      "tg-enter-delay": toMsDurationProperty(enter?.delay ?? DEFAULT_ENTER_DELAY_MS),
      "tg-enter-timing-function": enter?.timingFunction ?? (isCubic ? "var(--cubic-enter)" : "ease"),
      "tg-exit-opacity": toOpacityProperty(exit?.opacity ?? 0),
      "tg-exit-transform": exitTransform,
      "tg-exit-filter": toFilterProperty(exit ?? {}),
      "tg-exit-duration": toMsDurationProperty(exitDuration),
      "tg-exit-delay": toMsDurationProperty(exit?.delay ?? 0),
      "tg-exit-timing-function": exit?.timingFunction ?? (isCubic ? "var(--cubic-exit)" : "ease"),
      "tg-initial-opacity": toOpacityProperty(initial?.opacity ?? exit?.opacity ?? 0),
      "tg-initial-transform": initialTransform === "none" ? exitTransform : initialTransform,
      "tg-initial-filter": toFilterProperty(initial ?? exit ?? {}),
      "tg-layout-enter-duration": toMsDurationProperty(layoutEnter?.duration ?? DEFAULT_LAYOUT_MS),
      "tg-layout-enter-delay": toMsDurationProperty(layoutEnter?.delay ?? 0),
      "tg-layout-enter-timing-function": layoutEnter?.timingFunction ?? "var(--cubic-move)",
      "tg-layout-exit-duration": toMsDurationProperty(layoutExit?.duration ?? DEFAULT_LAYOUT_MS),
      "tg-layout-exit-delay": toMsDurationProperty(layoutExit?.delay ?? 0),
      "tg-layout-exit-timing-function": layoutExit?.timingFunction ?? "var(--cubic-move)",
      "tg-layout-move-duration": toMsDurationProperty(layoutMove?.duration ?? DEFAULT_LAYOUT_MS),
      "tg-layout-move-delay": toMsDurationProperty(layoutMove?.delay ?? 0),
      "tg-layout-move-timing-function": layoutMove?.timingFunction ?? "var(--cubic-move)",
    }),
  }
})

// The "captain" is the child whose size the container follows.
const container = ref<HTMLElement>()
let captain: Element | null = null
let exitTimestamp: number | null = null

const onEnter = (element: Element) => {
  const box = container.value
  if (!box) return
  // An exit less than 50 ms ago means the content is being swapped: a move.
  const justExited = !!exitTimestamp && Date.now() - exitTimestamp < 50
  const anotherCaptain = !!captain
  captain = element
  box.dataset.direction = justExited || anotherCaptain ? "move" : "in"
  if (!justExited) box.dataset.interrupted = String(!!box.style[props.dimension])
  box.style[props.dimension] = `${box.getBoundingClientRect()[props.dimension]}px`
}
const onEnterActive = (element: Element) => {
  const box = container.value
  if (!box || captain !== element) return
  // clientWidth and clientHeight ignore the scale() of entering children.
  box.style[props.dimension] = `${props.dimension === "width" ? element.clientWidth : element.clientHeight}px`
}
const onEnterComplete = (element: Element) =>
  waitForAnimationFrame(() => {
    if (container.value && captain === element) container.value.style[props.dimension] = ""
  })
const onExit = (element: Element) => {
  const box = container.value
  if (!box || (captain && captain !== element)) return
  captain = null
  exitTimestamp = Date.now()
  box.dataset.direction = "out"
  box.dataset.interrupted = String(!!box.style[props.dimension])
  box.style[props.dimension] = `${box.getBoundingClientRect()[props.dimension]}px`
}
const onExitActive = () => {
  if (container.value && !captain) container.value.style[props.dimension] = "0"
}
const onExitComplete = () =>
  waitForAnimationFrame(() => {
    if (container.value && !captain) container.value.style[props.dimension] = ""
  })
</script>

<template>
  <component
    :is="as"
    ref="container"
    :class="clsx(s.Layout, props.class)"
    :style="animation.variables"
    :data-item-anchor="itemAnchor"
    :data-clip="hideOverflow"
    :data-dimension="dimension"
  >
    <TransitionGroup
      :as="as"
      :class="clsx(s.TransitionItem, transitionClass)"
      :enter-duration="animation.enterTotal"
      :exit-duration="animation.exitTotal"
      :prevent-initial-transition="preventInitialTransition"
      @enter="onEnter"
      @enter-active="onEnterActive"
      @enter-complete="onEnterComplete"
      @exit="onExit"
      @exit-active="onExitActive"
      @exit-complete="onExitComplete"
    >
      <slot />
    </TransitionGroup>
  </component>
</template>
