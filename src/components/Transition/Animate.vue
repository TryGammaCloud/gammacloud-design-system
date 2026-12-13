<script setup lang="ts">
import clsx from "clsx"
import { computed } from "vue"
import {
  toCssVariables,
  toFilterProperty,
  toMsDurationProperty,
  toOpacityProperty,
  toTransformProperty,
} from "../../lib/helpers"
import s from "./Animate.module.css"
import type { InitialTransitionDefinition, TransitionDefinition } from "./shared"
import TransitionGroup from "./TransitionGroup.vue"

/** Port of Apps SDK UI's `<Animate>`: animates its keyed children as they mount and unmount. */
const props = withDefaults(
  defineProps<{
    as?: string
    class?: string
    transitionClass?: string
    enter?: TransitionDefinition
    exit?: TransitionDefinition
    initial?: InitialTransitionDefinition
    transitionPosition?: "absolute" | "static"
    forceCompositeLayer?: boolean
    preventInitialTransition?: boolean
  }>(),
  {
    as: "span",
    class: undefined,
    transitionClass: undefined,
    enter: undefined,
    exit: undefined,
    initial: undefined,
    transitionPosition: "absolute",
    forceCompositeLayer: false,
    preventInitialTransition: false,
  },
)

// Keep in sync with default values in Animate.module.css
const DEFAULT_ENTER_DURATION_MS_EASE = 400
const DEFAULT_ENTER_DURATION_MS_CUBIC = 500
const DEFAULT_EXIT_DURATION_MS_EASE = 200
const DEFAULT_EXIT_DURATION_MS_CUBIC = 300

const animation = computed(() => {
  const { initial, enter, exit, forceCompositeLayer } = props
  const initialTransform = toTransformProperty(initial)
  const enterTransform = toTransformProperty(enter)
  const exitTransform = toTransformProperty(exit)
  const isCubic = [initialTransform, exitTransform, enterTransform].some((t) => t !== "none")
  const enterDuration = enter?.duration ?? (isCubic ? DEFAULT_ENTER_DURATION_MS_CUBIC : DEFAULT_ENTER_DURATION_MS_EASE)
  const exitDuration = exit?.duration ?? (isCubic ? DEFAULT_EXIT_DURATION_MS_CUBIC : DEFAULT_EXIT_DURATION_MS_EASE)
  return {
    enterTotal: (enter?.delay ?? 0) + enterDuration,
    exitTotal: (exit?.delay ?? 0) + exitDuration,
    variables: toCssVariables({
      "tg-will-change": forceCompositeLayer ? "transform, opacity" : "auto",
      "tg-enter-opacity": toOpacityProperty(enter?.opacity ?? 1),
      "tg-enter-transform": enterTransform,
      "tg-enter-filter": toFilterProperty(enter),
      "tg-enter-duration": toMsDurationProperty(enterDuration),
      "tg-enter-delay": toMsDurationProperty(enter?.delay ?? 0),
      "tg-enter-timing-function": enter?.timingFunction ?? (isCubic ? "var(--cubic-enter)" : "ease"),
      "tg-exit-opacity": toOpacityProperty(exit?.opacity ?? 0),
      "tg-exit-transform": exitTransform,
      "tg-exit-filter": toFilterProperty(exit),
      "tg-exit-duration": toMsDurationProperty(exitDuration),
      "tg-exit-delay": toMsDurationProperty(exit?.delay ?? 0),
      "tg-exit-timing-function": exit?.timingFunction ?? (isCubic ? "var(--cubic-exit)" : "ease"),
      "tg-initial-opacity": toOpacityProperty(initial?.opacity ?? exit?.opacity ?? 0),
      "tg-initial-transform": initialTransform === "none" ? exitTransform : initialTransform,
      "tg-initial-filter": toFilterProperty(initial ?? exit ?? {}),
    }),
  }
})
</script>

<template>
  <component
    :is="as"
    :class="clsx('block', transitionPosition === 'absolute' && 'relative', props.class)"
    :data-transition-position="transitionPosition"
    :style="animation.variables"
  >
    <TransitionGroup
      :as="as"
      :class="clsx(s.TransitionItem, transitionClass)"
      :enter-duration="animation.enterTotal"
      :exit-duration="animation.exitTotal"
      :prevent-initial-transition="preventInitialTransition"
    >
      <slot />
    </TransitionGroup>
  </component>
</template>
