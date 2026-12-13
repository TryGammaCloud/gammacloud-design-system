<script setup lang="ts">
import clsx from "clsx"
import { onBeforeUnmount, onMounted, ref, useSlots } from "vue"
import { CheckCircle, Info, Warning } from "../../icons"
import type { SemanticColors, Variants } from "../../types"
import s from "./Alert.module.css"

/**
 * Port of Apps SDK UI's `<Alert>`. Slots: `title`, `description` (or the props of the same name), `actions`,
 * `indicator` (replaces the icon; `:indicator="false"` hides it).
 */
const props = withDefaults(
  defineProps<{
    color?: SemanticColors<"primary" | "danger" | "success" | "info" | "discovery" | "caution" | "warning">
    variant?: Variants<"solid" | "soft" | "outline">
    title?: string
    description?: string
    actionsPlacement?: "end" | "bottom"
    indicator?: false | undefined
    actionsClass?: string
  }>(),
  { color: "primary", variant: "outline", title: undefined, description: undefined, actionsPlacement: undefined, indicator: undefined, actionsClass: undefined },
)
const slots = useSlots()
const container = ref<HTMLDivElement>()
const actions = ref<HTMLDivElement>()
const autoPlacement = ref<"end" | "bottom">("end")
let observer: ResizeObserver | undefined

onMounted(() => {
  if (typeof ResizeObserver === "undefined" || !container.value) return
  observer = new ResizeObserver(([entry]) => {
    const containerWidth = entry?.contentRect.width ?? 0
    const actionsWidth = actions.value?.clientWidth ?? 0
    // Actions larger than a third of the container wrap below the message.
    if (actionsWidth && containerWidth) autoPlacement.value = actionsWidth > containerWidth / 3 ? "bottom" : "end"
  })
  observer.observe(container.value)
})
onBeforeUnmount(() => observer?.disconnect())

const icon = () => (["warning", "caution", "danger"].includes(props.color) ? Warning : props.color === "success" ? CheckCircle : Info)
</script>

<template>
  <div
    ref="container"
    :class="s.Alert"
    :data-variant="variant"
    :data-color="color"
    :role="color === 'danger' ? 'alert' : undefined"
    :data-actions-placement="actionsPlacement ?? autoPlacement"
  >
    <div v-if="indicator !== false" :class="s.Indicator">
      <slot name="indicator"><component :is="icon()" /></slot>
    </div>
    <div :class="s.Content">
      <div :class="s.Message">
        <div v-if="title || slots.title" :class="s.Title"><slot name="title">{{ title }}</slot></div>
        <div v-if="description || slots.description || slots.default" :class="s.Description">
          <slot name="description"><slot>{{ description }}</slot></slot>
        </div>
      </div>
      <div v-if="slots.actions" ref="actions" :class="clsx(s.Actions, actionsClass)"><slot name="actions" /></div>
    </div>
  </div>
</template>
