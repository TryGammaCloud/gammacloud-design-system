<script setup lang="ts">
import clsx from "clsx"
import { Comment, computed, Fragment, h, useSlots, type VNode } from "vue"
import {
  toCssVariables,
  toFilterProperty,
  toMsDurationProperty,
  toOpacityProperty,
  toTransformProperty,
  waitForAnimationFrame,
} from "../../lib/helpers"
import s from "./AnimateLayoutGroup.module.css"
import type { InitialTransitionDefinition, LayoutTransitionDefinition, TransitionDefinition } from "./shared"
import TransitionGroup from "./TransitionGroup.vue"

/**
 * Port of Apps SDK UI's `<AnimateLayoutGroup>`: a list whose keyed items grow in and shrink out
 * (height or width) while they fade, so that the items around them move smoothly.
 */
const props = withDefaults(
  defineProps<{
    as?: string
    class?: string
    transitionClass?: string
    dimension?: "width" | "height"
    layoutEnter?: LayoutTransitionDefinition
    layoutExit?: LayoutTransitionDefinition
    layoutMove?: LayoutTransitionDefinition
    enter?: TransitionDefinition
    exit?: TransitionDefinition
    initial?: InitialTransitionDefinition
    forceCompositeLayer?: boolean
    preventInitialTransition?: boolean
  }>(),
  {
    as: "span",
    class: undefined,
    transitionClass: undefined,
    dimension: "height",
    layoutEnter: undefined,
    layoutExit: undefined,
    layoutMove: undefined,
    enter: undefined,
    exit: undefined,
    initial: undefined,
    forceCompositeLayer: false,
    preventInitialTransition: false,
  },
)
const slots = useSlots()

// Keep in sync with default values in AnimateLayoutGroup.module.css
const DEFAULT_LAYOUT_MS = 300
const DEFAULT_LAYOUT_EXIT_DELAY_MS = 50
const DEFAULT_ENTER_MS = 400
const DEFAULT_ENTER_DELAY_MS = 150

const animation = computed(() => {
  const { initial, enter, exit, forceCompositeLayer, layoutEnter, layoutExit, layoutMove } = props
  const initialTransform = toTransformProperty(initial)
  const enterTransform = toTransformProperty(enter)
  const exitTransform = toTransformProperty(exit)
  const isCubic = [initialTransform, exitTransform, enterTransform].some((t) => t !== "none")
  const enterDuration = enter?.duration ?? DEFAULT_ENTER_MS
  const exitDuration = exit?.duration ?? (isCubic ? 300 : 200)
  const layoutEnterTotal = (layoutEnter?.delay ?? 0) + (layoutEnter?.duration ?? DEFAULT_LAYOUT_MS)
  const layoutExitTotal = (layoutExit?.delay ?? DEFAULT_LAYOUT_EXIT_DELAY_MS) + (layoutExit?.duration ?? DEFAULT_LAYOUT_MS)
  const layoutMoveTotal = (layoutMove?.delay ?? 0) + (layoutMove?.duration ?? DEFAULT_LAYOUT_MS)
  return {
    enterTotal: Math.max((enter?.delay ?? DEFAULT_ENTER_DELAY_MS) + enterDuration, layoutEnterTotal, layoutMoveTotal),
    exitTotal: Math.max((exit?.delay ?? 0) + exitDuration, layoutExitTotal, layoutMoveTotal),
    variables: toCssVariables({
      "tg-will-change": forceCompositeLayer ? "transform, opacity" : "auto",
      "tg-enter-opacity": toOpacityProperty(enter?.opacity ?? 1),
      "tg-enter-transform": enterTransform,
      "tg-enter-filter": toFilterProperty(enter ?? {}),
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
      "tg-layout-exit-delay": toMsDurationProperty(layoutExit?.delay ?? DEFAULT_LAYOUT_EXIT_DELAY_MS),
      "tg-layout-exit-timing-function": layoutExit?.timingFunction ?? "var(--cubic-move)",
      "tg-layout-move-duration": toMsDurationProperty(layoutMove?.duration ?? DEFAULT_LAYOUT_MS),
      "tg-layout-move-delay": toMsDurationProperty(layoutMove?.delay ?? DEFAULT_LAYOUT_MS),
      "tg-layout-move-timing-function": layoutMove?.timingFunction ?? "var(--cubic-move)",
    }) as Record<string, string>,
  }
})

const size = (element: Element) =>
  props.dimension === "width" ? element.firstElementChild?.clientWidth : element.firstElementChild?.clientHeight
const style = (element: Element) => (element as HTMLElement).style
const onEnter = (element: Element) => (style(element)[props.dimension] = "0")
const onEnterActive = (element: Element) =>
  waitForAnimationFrame(() => (style(element)[props.dimension] = `${size(element) ?? 0}px`))
const onEnterComplete = (element: Element) => waitForAnimationFrame(() => (style(element)[props.dimension] = ""))
const onExit = (element: Element) =>
  (style(element)[props.dimension] = `${element.getBoundingClientRect()[props.dimension]}px`)
const onExitActive = (element: Element) => waitForAnimationFrame(() => (style(element)[props.dimension] = "0"))

const flatten = (nodes: VNode[]): VNode[] =>
  nodes.flatMap((node) =>
    node.type === Fragment && Array.isArray(node.children)
      ? flatten(node.children as VNode[])
      : node.type === Comment
        ? []
        : [node],
  )
const Items = () =>
  flatten(slots.default?.() ?? []).map((child) =>
    h(
      props.as,
      { key: child.key ?? undefined, class: clsx(s.TransitionItem, props.transitionClass), "data-dimension": props.dimension },
      [child],
    ),
  )
</script>

<template>
  <TransitionGroup
    :as="as"
    :class="clsx(s.LayoutItem, props.class)"
    :item-style="animation.variables"
    :enter-duration="animation.enterTotal + 32"
    :exit-duration="animation.exitTotal + 32"
    :prevent-initial-transition="preventInitialTransition"
    @enter="onEnter"
    @enter-active="onEnterActive"
    @enter-complete="onEnterComplete"
    @exit="onExit"
    @exit-active="onExitActive"
  >
    <Items />
  </TransitionGroup>
</template>
