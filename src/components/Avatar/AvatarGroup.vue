<script setup lang="ts">
import { type VNode, h, useSlots } from "vue"
import { toCssVariables } from "../../lib/helpers"
import s from "./AvatarGroup.module.css"

/** Port of Apps SDK UI's `<AvatarGroup>`: avatars stacked, the first on top (`stack="start"`) or the last. */
const props = withDefaults(defineProps<{ stack?: "start" | "end"; size?: number }>(), { stack: "start", size: undefined })
const slots = useSlots()
const Children = () => {
  const children = (slots.default?.() ?? []).flatMap((node: VNode) => (Array.isArray(node.children) && typeof node.type === "symbol" ? (node.children as VNode[]) : [node]))
  return (props.stack === "start" ? children.slice().reverse() : children).map((child) => h(child))
}
</script>

<template>
  <div :class="s.Group" :data-stack="stack" :style="toCssVariables({ 'avatar-size': size })"><Children /></div>
</template>
