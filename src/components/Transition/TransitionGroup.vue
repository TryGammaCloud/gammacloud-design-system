<script setup lang="ts">
import clsx from "clsx"
import { Comment, Fragment, TransitionGroup as VueTransitionGroup, h, useSlots, type VNode } from "vue"
import { prefersReducedMotion } from "../../lib/helpers"
import s from "./TransitionGroup.module.css"

/**
 * Port of Apps SDK UI's `<TransitionGroup>`: each child (keyed with `key`) is wrapped in `as` and receives
 * `[data-entering]`, `[data-entering-active]`, `[data-exiting]` and `[data-exiting-active]` while it
 * mounts and unmounts, so the transitions are written in CSS against these attributes.
 */
const props = withDefaults(
  defineProps<{
    as?: string
    class?: string
    /** Style applied to each child wrapper. */
    itemStyle?: Record<string, string>
    transitionId?: string
    enterDuration?: number
    exitDuration?: number
    /** Skip the enter transition of the children present on the first render. */
    preventInitialTransition?: boolean
  }>(),
  { as: "span", class: undefined, itemStyle: undefined, transitionId: undefined, enterDuration: 0, exitDuration: 0, preventInitialTransition: false },
)
const emit = defineEmits<{
  (event: "enter" | "enterActive" | "enterComplete" | "exit" | "exitActive" | "exitComplete", element: Element): void
}>()
const slots = useSlots()

const nextFrame = (callback: () => void) => {
  if (typeof requestAnimationFrame !== "function") return void setTimeout(callback)
  requestAnimationFrame(() => requestAnimationFrame(callback))
}
const clear = (element: Element) => {
  for (const name of ["data-entering", "data-entering-active", "data-exiting", "data-exiting-active", "data-interrupted"])
    element.removeAttribute(name)
}
const duration = (ms: number) => (prefersReducedMotion() ? 0 : ms)

const hooks = {
  onBeforeEnter(element: Element) {
    clear(element)
    element.setAttribute("data-entering", "")
    emit("enter", element)
  },
  onEnter(element: Element, done: () => void) {
    nextFrame(() => {
      element.setAttribute("data-entering-active", "")
      emit("enterActive", element)
      setTimeout(done, duration(props.enterDuration))
    })
  },
  onAfterEnter(element: Element) {
    clear(element)
    emit("enterComplete", element)
  },
  onEnterCancelled(element: Element) {
    element.setAttribute("data-interrupted", "")
  },
  onBeforeLeave(element: Element) {
    clear(element)
    element.setAttribute("data-exiting", "")
    emit("exit", element)
  },
  onLeave(element: Element, done: () => void) {
    nextFrame(() => {
      element.setAttribute("data-exiting-active", "")
      emit("exitActive", element)
      setTimeout(done, duration(props.exitDuration))
    })
  },
  onAfterLeave(element: Element) {
    emit("exitComplete", element)
  },
}

const render = () => {
  // Fragments (v-for) are flattened so that each keyed item transitions on its own; v-if comments are dropped.
  const flatten = (nodes: VNode[]): VNode[] =>
    nodes.flatMap((node) =>
      node.type === Fragment && Array.isArray(node.children) ? flatten(node.children as VNode[]) : node.type === Comment ? [] : [node],
    )
  const children = flatten(slots.default?.() ?? [])
  return h(
    VueTransitionGroup,
    { css: false, appear: !props.preventInitialTransition, ...hooks },
    () =>
      children.map((child, index) =>
        h(
          props.as,
          { "key": child.key ?? index, "class": clsx(props.class, s.TransitionGroupChild), "style": props.itemStyle, "data-transition-id": props.transitionId },
          [child],
        ),
      ),
  )
}
</script>

<template>
  <render />
</template>
